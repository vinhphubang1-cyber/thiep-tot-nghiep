import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { ipAddress } from '@vercel/functions'
import { checkBotId } from 'botid/server'

const DEVICE_COOKIE_NAME = 'pb_dev'

export interface ServerSupabaseEnv {
  url: string
  publishableKey: string
  serverSecret: string
}

export function getServerSupabaseEnv(): ServerSupabaseEnv {
  const url = (
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '')

  const publishableKey = (
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim()

  const serverSecret = (process.env.SERVER_GATE_SECRET || '').trim()

  if (!url || !publishableKey || !serverSecret) {
    throw new Error('SERVER_ENV_NOT_CONFIGURED')
  }

  return { url, publishableKey, serverSecret }
}

export function getClientIp(request: Request): string {
  const vercelIp = ipAddress(request)
  if (vercelIp) return vercelIp

  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

export async function checkRequestBotStatus(): Promise<{
  isBot: boolean
  bypassed: boolean
}> {
  const verdict = await checkBotId()
  return {
    isBot: Boolean(verdict.isBot),
    bypassed: Boolean(verdict.bypassed),
  }
}

function signDeviceId(deviceId: string, secret: string): string {
  return createHmac('sha256', secret)
    .update(`pb-device:${deviceId}`)
    .digest('hex')
    .slice(0, 24)
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const map: Record<string, string> = {}
  if (!cookieHeader) return map
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) map[key] = val
  }
  return map
}

function isValidDeviceToken(raw: string): boolean {
  return /^[A-Za-z0-9_-]{12,48}$/.test(raw)
}

/**
 * Resolves a tamper-proof per-device identifier backed by an HttpOnly HMAC-signed cookie.
 * If a valid signed cookie exists, it ALWAYS takes precedence over any client-provided hint
 * so clearing localStorage cannot reset the 10-photo per-device photobooth quota.
 */
export function resolveSignedDeviceId(
  request: Request,
  serverSecret: string,
  clientHint?: string | null,
): { deviceId: string; setCookieHeader?: string } {
  const cookies = parseCookies(request.headers.get('cookie'))
  const existingCookie = cookies[DEVICE_COOKIE_NAME]

  if (existingCookie && existingCookie.includes('.')) {
    const [rawId, rawSig] = existingCookie.split('.')
    if (rawId && rawSig && isValidDeviceToken(rawId) && /^[a-f0-9]{24}$/.test(rawSig)) {
      const expectedSig = signDeviceId(rawId, serverSecret)
      const a = Buffer.from(rawSig, 'utf-8')
      const b = Buffer.from(expectedSig, 'utf-8')
      if (a.length === b.length && timingSafeEqual(a, b)) {
        return { deviceId: rawId }
      }
    }
  }

  const cleanHint = (clientHint ?? '').trim()
  const deviceId = isValidDeviceToken(cleanHint)
    ? cleanHint
    : randomUUID().replace(/-/g, '')
  const sig = signDeviceId(deviceId, serverSecret)
  const isSecure = new URL(request.url).protocol === 'https:'
  const cookieAttrs = [
    `${DEVICE_COOKIE_NAME}=${deviceId}.${sig}`,
    'Path=/',
    'Max-Age=31536000',
    'HttpOnly',
    'SameSite=Lax',
    ...(isSecure ? ['Secure'] : []),
  ]

  return {
    deviceId,
    setCookieHeader: cookieAttrs.join('; '),
  }
}

export async function callSupabaseRpc<T>(
  env: ServerSupabaseEnv,
  fnName: string,
  payload: Record<string, unknown>,
): Promise<{ data: T | null; errorMessage: string | null; status: number }> {
  const res = await fetch(`${env.url}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      apikey: env.publishableKey,
      Authorization: `Bearer ${env.publishableKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  })

  if (!res.ok) {
    let message = `RPC_${res.status}`
    try {
      const errBody = (await res.json()) as { message?: string; error?: string }
      message = errBody.message || errBody.error || message
    } catch {
      // Ignore parse failure
    }
    return { data: null, errorMessage: message, status: res.status }
  }

  const data = (await res.json()) as T
  return { data, errorMessage: null, status: res.status }
}
