import { metric } from '@vercel/functions'
import {
  callSupabaseRpc,
  checkRequestBotStatus,
  getClientIp,
  getServerSupabaseEnv,
} from './_lib/security.js'

interface RsvpRequestBody {
  guestName?: string
  inviteCode?: string
  status?: 'attending' | 'declined'
  guestsCount?: number
  wish?: string
  roleTag?: string
  photoDataUrl?: string
  signatureDataUrl?: string
  website?: string
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let modeTag: 'linked' | 'public' = 'public'

  try {
    let body: RsvpRequestBody
    try {
      body = (await request.json()) as RsvpRequestBody
    } catch {
      return Response.json(
        { error: 'INVALID_BODY', message: 'Dữ liệu gửi lên không hợp lệ.' },
        { status: 400 },
      )
    }

    const inviteCode = typeof body.inviteCode === 'string' ? body.inviteCode.trim() : ''
    modeTag = inviteCode ? 'linked' : 'public'

    // 1. Silent honeypot trap for automated form-fillers
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      metric('rsvp_api.submitted', 1, { outcome: 'honeypot', mode: modeTag })
      return Response.json(
        { error: 'BOT_BLOCKED', message: 'Không thể xác thực yêu cầu.' },
        { status: 400 },
      )
    }

    // 2. Invisible Vercel BotID check (zero CAPTCHA for real guests)
    const botCheck = await checkRequestBotStatus()
    if (botCheck.isBot) {
      metric('rsvp_api.submitted', 1, { outcome: 'bot_blocked', mode: modeTag })
      return Response.json(
        {
          error: 'BOT_BLOCKED',
          message:
            'Trình duyệt chưa hoàn tất xác thực tự động. Bạn vui lòng tải lại trang rồi gửi lại nhé.',
        },
        { status: 403 },
      )
    }

    const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : ''
    if (!guestName || guestName.length > 120) {
      return Response.json(
        { error: 'INVALID_GUEST_NAME', message: 'Vui lòng nhập tên của bạn.' },
        { status: 400 },
      )
    }

    const status = body.status === 'declined' ? 'declined' : 'attending'
    const guestsCount =
      status === 'attending'
        ? Math.max(1, Math.min(10, Number(body.guestsCount) || 1))
        : 0
    const wish = typeof body.wish === 'string' ? body.wish.trim().slice(0, 600) : ''
    const photoDataUrl =
      typeof body.photoDataUrl === 'string' && body.photoDataUrl.trim()
        ? body.photoDataUrl.trim()
        : null
    const signatureDataUrl =
      typeof body.signatureDataUrl === 'string' && body.signatureDataUrl.trim()
        ? body.signatureDataUrl.trim()
        : null

    const env = getServerSupabaseEnv()
    const clientIp = getClientIp(request)

    const { data, errorMessage } = await callSupabaseRpc<Record<string, unknown>>(
      env,
      'submit_rsvp_entry',
      {
        p_guest_name: guestName,
        p_status: status,
        p_guests_count: guestsCount,
        p_wish: wish,
        p_role_tag: null,
        p_photo_data_url: photoDataUrl,
        p_signature_data_url: signatureDataUrl,
        p_existing_ticket_code: null,
        p_invite_code: inviteCode || null,
        p_server_secret: env.serverSecret,
        p_client_ip: clientIp,
      },
    )

    if (errorMessage || !data) {
      if (errorMessage?.includes('RATE_LIMIT_EXCEEDED')) {
        metric('rsvp_api.submitted', 1, { outcome: 'rate_limited', mode: modeTag })
        return Response.json(
          {
            error: 'RATE_LIMIT_EXCEEDED',
            message:
              'Bạn thao tác hơi nhanh rồi — vui lòng đợi vài phút rồi thử lại nhé.',
          },
          { status: 429 },
        )
      }

      if (errorMessage?.includes('INVALID_INVITE_CODE')) {
        metric('rsvp_api.submitted', 1, { outcome: 'error', mode: modeTag })
        return Response.json(
          {
            error: 'INVALID_INVITE_CODE',
            message: 'Mã thư mời không hợp lệ. Vui lòng mở lại đúng đường link mời của bạn.',
          },
          { status: 400 },
        )
      }

      if (errorMessage?.includes('PHOTO_TOO_LARGE')) {
        return Response.json(
          {
            error: 'PHOTO_TOO_LARGE',
            message: 'Ảnh đính kèm hơi lớn, bạn vui lòng chọn tấm ảnh nhẹ hơn nhé.',
          },
          { status: 400 },
        )
      }

      console.error('[api/rsvp] Supabase RPC error:', errorMessage)
      metric('rsvp_api.submitted', 1, { outcome: 'error', mode: modeTag })
      return Response.json(
        {
          error: 'RSVP_SUBMIT_FAILED',
          message: 'Chưa thể gửi phản hồi lúc này. Bạn vui lòng thử lại sau nhé.',
        },
        { status: 500 },
      )
    }

    metric('rsvp_api.submitted', 1, { outcome: 'success', mode: modeTag })
    return Response.json({ submission: data }, { status: 200 })
  } catch (err) {
    console.error('[api/rsvp] Unexpected error:', err)
    metric('rsvp_api.submitted', 1, { outcome: 'error', mode: modeTag })
    return Response.json(
      {
        error: 'RSVP_SUBMIT_FAILED',
        message: 'Chưa thể gửi phản hồi lúc này. Bạn vui lòng thử lại sau nhé.',
      },
      { status: 500 },
    )
  } finally {
    metric('rsvp_api.duration_ms', performance.now() - startedAt, {
      mode: modeTag,
    })
  }
}
