import { metric } from '@vercel/functions'
import {
  callSupabaseRpc,
  getClientIp,
  getServerSupabaseEnv,
} from './_lib/security.js'

interface VerifyCodeRpcResult {
  ok?: boolean
  valid?: boolean
  rateLimited?: boolean
  guestName?: string
  inviteCode?: string
  inviteSession?: string
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = Date.now()
  let outcome = 'unknown'

  try {
    let payload: { code?: unknown }
    try {
      payload = (await request.json()) as { code?: unknown }
    } catch {
      outcome = 'bad_request'
      return jsonResponse({ ok: false, valid: false, error: 'INVALID_JSON' }, 400)
    }

    const rawCode = typeof payload.code === 'string' ? payload.code.trim() : ''
    if (!/^[A-Za-z0-9]{5}$/.test(rawCode)) {
      outcome = 'invalid_format'
      return jsonResponse({ ok: true, valid: false }, 200)
    }

    const env = getServerSupabaseEnv()
    const clientIp = getClientIp(request)

    const { data, errorMessage } = await callSupabaseRpc<VerifyCodeRpcResult>(
      env,
      'verify_thankyou_code',
      {
        p_code: rawCode,
        p_client_ip: clientIp,
        p_server_secret: env.serverSecret,
      },
    )

    if (errorMessage || !data) {
      outcome = 'rpc_error'
      return jsonResponse(
        { ok: false, valid: false, error: 'LOOKUP_FAILED' },
        502,
      )
    }

    if (data.rateLimited) {
      outcome = 'rate_limited'
      return jsonResponse(
        { ok: false, valid: false, rateLimited: true },
        429,
      )
    }

    if (data.valid && data.guestName) {
      outcome = 'matched'
      return jsonResponse({
        ok: true,
        valid: true,
        guestName: data.guestName,
        inviteCode: data.inviteCode ?? rawCode,
      })
    }

    outcome = 'not_found'
    return jsonResponse({ ok: true, valid: false })
  } catch {
    outcome = 'error'
    return jsonResponse({ ok: false, valid: false, error: 'SERVER_ERROR' }, 500)
  } finally {
    metric('thankyou_lookup.checked', 1, { outcome })
    metric('thankyou_lookup.duration_ms', Date.now() - startedAt, { outcome })
  }
}
