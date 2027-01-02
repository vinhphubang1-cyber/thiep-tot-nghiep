import { randomBytes } from 'node:crypto'
import { metric } from '@vercel/functions'
import {
  callSupabaseRpc,
  checkRequestBotStatus,
  getClientIp,
  getServerSupabaseEnv,
} from './_lib/security.js'

const MAX_PHOTO_BYTES = 3 * 1024 * 1024 // 3 MB
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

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

function extensionForMime(mime: string): 'jpg' | 'png' | 'webp' {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let modeTag: 'linked' | 'public' = 'public'

  try {
    const contentType = request.headers.get('content-type') || ''
    let body: RsvpRequestBody = {}
    let photoFile: File | null = null

    if (contentType.includes('multipart/form-data')) {
      let form: FormData
      try {
        form = await request.formData()
      } catch {
        return Response.json(
          { error: 'INVALID_BODY', message: 'Dữ liệu gửi lên không hợp lệ.' },
          { status: 400 },
        )
      }

      const rawPhoto = form.get('photo')
      if (rawPhoto instanceof File && rawPhoto.size > 0) {
        photoFile = rawPhoto
      }

      const readText = (key: string): string => {
        const value = form.get(key)
        return typeof value === 'string' ? value : ''
      }

      body = {
        guestName: readText('guestName'),
        inviteCode: readText('inviteCode'),
        status: readText('status') === 'declined' ? 'declined' : 'attending',
        guestsCount: Number(readText('guestsCount')) || 1,
        wish: readText('wish'),
        roleTag: readText('roleTag'),
        photoDataUrl: readText('photoDataUrl'),
        signatureDataUrl: readText('signatureDataUrl'),
        website: readText('website'),
      }
    } else {
      try {
        body = (await request.json()) as RsvpRequestBody
      } catch {
        return Response.json(
          { error: 'INVALID_BODY', message: 'Dữ liệu gửi lên không hợp lệ.' },
          { status: 400 },
        )
      }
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

    if (inviteCode && !/^[A-Za-z0-9]{5}$/.test(inviteCode)) {
      return Response.json(
        {
          error: 'INVALID_INVITE_CODE',
          message: 'Mã thư mời không hợp lệ. Vui lòng mở lại đúng đường link mời của bạn.',
        },
        { status: 400 },
      )
    }

    const status = body.status === 'declined' ? 'declined' : 'attending'
    const guestsCount =
      status === 'attending'
        ? Math.max(1, Math.min(10, Number(body.guestsCount) || 1))
        : 0
    const wish = typeof body.wish === 'string' ? body.wish.trim().slice(0, 600) : ''
    const signatureDataUrl =
      typeof body.signatureDataUrl === 'string' && body.signatureDataUrl.trim()
        ? body.signatureDataUrl.trim()
        : null

    const env = getServerSupabaseEnv()
    const clientIp = getClientIp(request)

    // 3. Upload newly selected high-res memory photo to Supabase Storage (CDN)
    let photoDataUrl: string | null =
      typeof body.photoDataUrl === 'string' && body.photoDataUrl.trim()
        ? body.photoDataUrl.trim()
        : null

    if (photoFile) {
      const mimeType = photoFile.type || 'image/jpeg'
      if (!ALLOWED_PHOTO_TYPES.has(mimeType)) {
        return Response.json(
          {
            error: 'INVALID_PHOTO_TYPE',
            message: 'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.',
          },
          { status: 400 },
        )
      }

      if (photoFile.size > MAX_PHOTO_BYTES) {
        return Response.json(
          {
            error: 'PHOTO_TOO_LARGE',
            message: 'Ảnh đính kèm hơi lớn (tối đa 3MB), bạn vui lòng chọn tấm ảnh nhẹ hơn nhé.',
          },
          { status: 400 },
        )
      }

      const ext = extensionForMime(mimeType)
      const storagePath = `wishes/${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`

      const reserve = await callSupabaseRpc<{ ok: boolean }>(
        env,
        'reserve_guestbook_photo_upload',
        {
          p_server_secret: env.serverSecret,
          p_client_ip: clientIp,
          p_storage_path: storagePath,
        },
      )

      if (reserve.errorMessage || !reserve.data?.ok) {
        if (reserve.errorMessage?.includes('RATE_LIMIT_EXCEEDED')) {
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

        console.error('[api/rsvp] Photo ticket reserve error:', reserve.errorMessage)
        return Response.json(
          {
            error: 'PHOTO_UPLOAD_FAILED',
            message: 'Chưa thể tải ảnh kỷ niệm lên lúc này. Bạn vui lòng thử lại sau nhé.',
          },
          { status: 500 },
        )
      }

      const bytes = new Uint8Array(await photoFile.arrayBuffer())
      const uploadRes = await fetch(
        `${env.url}/storage/v1/object/guestbook-photos/${storagePath}`,
        {
          method: 'POST',
          headers: {
            apikey: env.publishableKey,
            Authorization: `Bearer ${env.publishableKey}`,
            'Content-Type': mimeType,
            'cache-control': '31536000',
            'x-upsert': 'false',
          },
          body: bytes,
          signal: AbortSignal.timeout(12000),
        },
      )

      if (!uploadRes.ok) {
        const detail = await uploadRes.text().catch(() => '')
        console.error('[api/rsvp] Storage upload failed:', uploadRes.status, detail)
        return Response.json(
          {
            error: 'PHOTO_UPLOAD_FAILED',
            message: 'Chưa thể tải ảnh kỷ niệm lên lúc này. Bạn vui lòng thử lại sau nhé.',
          },
          { status: 502 },
        )
      }

      photoDataUrl = `${env.url}/storage/v1/object/public/guestbook-photos/${storagePath}`
      metric('rsvp_api.photo_uploaded', 1, { mode: modeTag })
    }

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

      if (
        errorMessage?.includes('PHOTO_TOO_LARGE') ||
        errorMessage?.includes('INVALID_PHOTO_URL')
      ) {
        return Response.json(
          {
            error: 'PHOTO_TOO_LARGE',
            message: 'Ảnh đính kèm chưa hợp lệ hoặc quá lớn, bạn vui lòng chọn lại ảnh nhé.',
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
