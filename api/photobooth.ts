import { randomBytes } from 'node:crypto'
import { metric } from '@vercel/functions'
import {
  callSupabaseRpc,
  checkRequestBotStatus,
  getClientIp,
  getServerSupabaseEnv,
  resolveSignedDeviceId,
} from './_lib/security.js'

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024 // 3 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

interface DeviceQuotaResponse {
  usedCount: number
  maxPerDevice: number
  remainingCount: number
}

function withDeviceCookie(
  body: Record<string, unknown>,
  status: number,
  setCookieHeader?: string,
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  }
  if (setCookieHeader) {
    headers['Set-Cookie'] = setCookieHeader
  }
  return new Response(JSON.stringify(body), { status, headers })
}

export async function GET(request: Request): Promise<Response> {
  try {
    const env = getServerSupabaseEnv()
    const clientHint = request.headers.get('x-device-id')
    const { deviceId, setCookieHeader } = resolveSignedDeviceId(
      request,
      env.serverSecret,
      clientHint,
    )

    const { data, errorMessage } = await callSupabaseRpc<DeviceQuotaResponse>(
      env,
      'get_photobooth_device_quota',
      {
        p_server_secret: env.serverSecret,
        p_device_id: deviceId,
      },
    )

    if (errorMessage || !data) {
      return withDeviceCookie(
        { usedCount: 0, maxPerDevice: 10, remainingCount: 10 },
        200,
        setCookieHeader,
      )
    }

    return withDeviceCookie(
      {
        usedCount: data.usedCount,
        maxPerDevice: data.maxPerDevice,
        remainingCount: data.remainingCount,
      },
      200,
      setCookieHeader,
    )
  } catch {
    return Response.json(
      { usedCount: 0, maxPerDevice: 10, remainingCount: 10 },
      { status: 200 },
    )
  }
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now()
  let outcomeTag = 'error'

  try {
    // 1. Invisible Vercel BotID check
    const botCheck = await checkRequestBotStatus()
    if (botCheck.isBot) {
      outcomeTag = 'bot_blocked'
      return Response.json(
        {
          error: 'BOT_BLOCKED',
          message:
            'Trình duyệt chưa hoàn tất xác thực tự động. Bạn vui lòng tải lại trang rồi thử đăng lại nhé.',
        },
        { status: 403 },
      )
    }

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return Response.json(
        { error: 'INVALID_FORM', message: 'Dữ liệu ảnh gửi lên không hợp lệ.' },
        { status: 400 },
      )
    }

    const honeypot = form.get('website')
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      outcomeTag = 'bot_blocked'
      return Response.json(
        { error: 'BOT_BLOCKED', message: 'Không thể xác thực yêu cầu.' },
        { status: 400 },
      )
    }

    const fileEntry = form.get('image')
    if (!(fileEntry instanceof File)) {
      return Response.json(
        { error: 'MISSING_IMAGE', message: 'Chưa có ảnh để đăng lên kho chung.' },
        { status: 400 },
      )
    }

    const mimeType = fileEntry.type || 'image/jpeg'
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return Response.json(
        { error: 'INVALID_IMAGE_TYPE', message: 'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.' },
        { status: 400 },
      )
    }

    if (fileEntry.size <= 0 || fileEntry.size > MAX_UPLOAD_BYTES) {
      return Response.json(
        { error: 'IMAGE_TOO_LARGE', message: 'Dung lượng ảnh vượt quá 3MB.' },
        { status: 400 },
      )
    }

    const guestName = String(form.get('guestName') ?? '').trim().slice(0, 120)
    if (!guestName) {
      return Response.json(
        { error: 'INVALID_GUEST_NAME', message: 'Vui lòng nhập tên trước khi đăng ảnh.' },
        { status: 400 },
      )
    }

    const caption = String(form.get('caption') ?? '').trim().slice(0, 140)
    const frameKey = String(form.get('frameKey') ?? 'velvet-ribbon').trim().slice(0, 40)
    const layoutKey = String(form.get('layoutKey') ?? 'grid-2x2').trim().slice(0, 32)
    const clientDeviceHint = String(form.get('deviceId') ?? '').trim()

    const env = getServerSupabaseEnv()
    const clientIp = getClientIp(request)
    const { deviceId, setCookieHeader } = resolveSignedDeviceId(
      request,
      env.serverSecret,
      clientDeviceHint,
    )

    const storagePath = `posts/${Date.now()}-${randomBytes(4).toString('hex')}.jpg`

    // 2. Reserve upload ticket + enforce gallery open + 10 photos/device + IP safety ceiling
    const reserve = await callSupabaseRpc<{
      ok: boolean
      usedCount: number
      maxPerDevice: number
    }>(env, 'reserve_photobooth_upload', {
      p_server_secret: env.serverSecret,
      p_device_id: deviceId,
      p_client_ip: clientIp,
      p_storage_path: storagePath,
    })

    if (reserve.errorMessage || !reserve.data?.ok) {
      if (reserve.errorMessage?.includes('GALLERY_UPLOADS_LOCKED')) {
        outcomeTag = 'locked'
        return withDeviceCookie(
          {
            error: 'GALLERY_UPLOADS_LOCKED',
            message: 'Kho ảnh chung hiện đang tạm khóa trước ngày lễ.',
          },
          403,
          setCookieHeader,
        )
      }
      if (reserve.errorMessage?.includes('DEVICE_UPLOAD_LIMIT_REACHED')) {
        outcomeTag = 'device_limit'
        return withDeviceCookie(
          {
            error: 'DEVICE_UPLOAD_LIMIT_REACHED',
            usedCount: 10,
            maxPerDevice: 10,
            remainingCount: 0,
            message:
              'Thiết bị này đã đăng đủ tối đa 10 ảnh lên Kho Ảnh Chung rồi nhé! Bạn vẫn có thể chụp và lưu ảnh về máy thoải mái.',
          },
          429,
          setCookieHeader,
        )
      }
      if (reserve.errorMessage?.includes('RATE_LIMIT_EXCEEDED')) {
        outcomeTag = 'rate_limited'
        return withDeviceCookie(
          {
            error: 'RATE_LIMIT_EXCEEDED',
            message: 'Hệ thống đang nhận hơi nhiều ảnh từ mạng này, bạn đợi lát nữa thử lại nhé.',
          },
          429,
          setCookieHeader,
        )
      }

      console.error('[api/photobooth] Reserve error:', reserve.errorMessage)
      return withDeviceCookie(
        {
          error: 'PUBLISH_POST_FAILED',
          message: 'Chưa thể đăng ảnh lúc này. Bạn vui lòng thử lại sau nhé!',
        },
        500,
        setCookieHeader,
      )
    }

    // 3. Upload JPEG bytes to Supabase Storage using the server-minted 1-time ticket
    const bytes = new Uint8Array(await fileEntry.arrayBuffer())
    const uploadRes = await fetch(
      `${env.url}/storage/v1/object/photobooth-gallery/${storagePath}`,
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
        signal: AbortSignal.timeout(10000),
      },
    )

    if (!uploadRes.ok) {
      const detail = await uploadRes.text().catch(() => '')
      console.error('[api/photobooth] Storage upload failed:', uploadRes.status, detail)
      return withDeviceCookie(
        {
          error: 'GALLERY_UPLOAD_FAILED',
          message: 'Chưa thể tải ảnh lên lúc này. Bạn vui lòng thử lại nhé!',
        },
        502,
        setCookieHeader,
      )
    }

    const publicUrl = `${env.url}/storage/v1/object/public/photobooth-gallery/${storagePath}`

    // 4. Finalize post in Postgres (atomically consumes ticket & enforces 10/device cap)
    const published = await callSupabaseRpc<
      Record<string, unknown> & {
        deviceUsedCount?: number
        deviceLimit?: number
      }
    >(env, 'publish_photobooth_post', {
      p_guest_name: guestName,
      p_caption: caption,
      p_frame_key: frameKey,
      p_layout_key: layoutKey,
      p_image_url: publicUrl,
      p_storage_path: storagePath,
      p_server_secret: env.serverSecret,
      p_device_id: deviceId,
    })

    if (published.errorMessage || !published.data) {
      if (published.errorMessage?.includes('DEVICE_UPLOAD_LIMIT_REACHED')) {
        outcomeTag = 'device_limit'
        return withDeviceCookie(
          {
            error: 'DEVICE_UPLOAD_LIMIT_REACHED',
            usedCount: 10,
            maxPerDevice: 10,
            remainingCount: 0,
            message:
              'Thiết bị này đã đăng đủ tối đa 10 ảnh lên Kho Ảnh Chung rồi nhé! Bạn vẫn có thể chụp và lưu ảnh về máy thoải mái.',
          },
          429,
          setCookieHeader,
        )
      }
      console.error('[api/photobooth] Publish error:', published.errorMessage)
      return withDeviceCookie(
        {
          error: 'PUBLISH_POST_FAILED',
          message: 'Chưa thể đăng ảnh lúc này. Bạn vui lòng thử lại sau nhé!',
        },
        500,
        setCookieHeader,
      )
    }

    const usedCount = Number(published.data.deviceUsedCount ?? 1)
    const maxPerDevice = Number(published.data.deviceLimit ?? 10)
    outcomeTag = 'success'

    return withDeviceCookie(
      {
        post: published.data,
        quota: {
          usedCount,
          maxPerDevice,
          remainingCount: Math.max(0, maxPerDevice - usedCount),
        },
      },
      200,
      setCookieHeader,
    )
  } catch (err) {
    console.error('[api/photobooth] Unexpected error:', err)
    return Response.json(
      {
        error: 'PUBLISH_POST_FAILED',
        message: 'Chưa thể đăng ảnh lúc này. Bạn vui lòng thử lại sau nhé!',
      },
      { status: 500 },
    )
  } finally {
    metric('photobooth_api.published', 1, { outcome: outcomeTag })
    metric('photobooth_api.duration_ms', performance.now() - startedAt, {
      outcome: outcomeTag,
    })
  }
}
