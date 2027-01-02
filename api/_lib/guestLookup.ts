export type GuestInviteSession = 'all' | 'morning' | 'afternoon'

export interface PublicInvitationMeta {
  scriptTitle: string
  vietnameseTitle: string
  graduateName: string
  university: string
  venueName: string
  venueAddress: string
  dateDots: string
  dateDisplay: string
  timeDisplay: string
  morningTimeDisplay: string
  afternoonTimeDisplay: string
}

export interface ResolvedOgGuestContext {
  isPersonalized: boolean
  isGroup: boolean
  guestName: string
  inviteCode: string
  session: GuestInviteSession
  sessionTimeDisplay: string
  canonicalTo: string
  groupOgToken: string
  meta: PublicInvitationMeta
}

const DEFAULT_META: PublicInvitationMeta = {
  scriptTitle: 'Graduation',
  vietnameseTitle: 'Lễ Tốt Nghiệp',
  graduateName: 'Phú Băng Vinh',
  university: 'Trường Đại học Ngân hàng TP.HCM',
  venueName: 'Trường Đại học Ngân hàng TP.HCM',
  venueAddress: '56 Đ. Hoàng Diệu 2, Thủ Đức, Hồ Chí Minh',
  dateDots: '09 . 01 . 2027',
  dateDisplay: 'Thứ Bảy, 09.01.2027',
  timeDisplay: '09:00 — 13:30',
  morningTimeDisplay: '09:00 — 11:30',
  afternoonTimeDisplay: '16:00 — 17:30',
}

const INVITE_CODE_SUFFIX_RE = /-([A-Za-z0-9]{5})$/
const GROUP_OG_TOKEN_RE = /^grp-([A-Za-z0-9_-]{1,220})$/
const SETTINGS_TTL_MS = 60_000

let cachedSettings: { data: PublicInvitationMeta; expiresAt: number } | null =
  null

function getSupabaseEnv(): { url: string; key: string } {
  const url = (
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '')
  const key = (
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim()
  return { url, key }
}

export function normalizeSession(raw: unknown): GuestInviteSession {
  if (typeof raw === 'string') {
    const clean = raw.trim().toLowerCase()
    if (clean === 'morning' || clean === 'afternoon' || clean === 'all') {
      return clean
    }
  }
  return 'all'
}

export function sanitizeGroupName(raw: string | null | undefined): string {
  return (raw ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

export function encodeGroupOgToken(groupName: string): string {
  const clean = sanitizeGroupName(groupName)
  if (!clean) return ''
  return `grp-${Buffer.from(clean, 'utf8').toString('base64url')}`
}

export function decodeGroupOgToken(token: string | null | undefined): string {
  if (!token) return ''
  const match = token.trim().match(GROUP_OG_TOKEN_RE)
  if (!match) return ''
  try {
    const decoded = Buffer.from(match[1], 'base64url').toString('utf8')
    return sanitizeGroupName(decoded)
  } catch {
    return ''
  }
}

export function parseInviteToParam(rawTo: string | null | undefined): {
  guestName: string
  inviteCode: string
} {
  const cleaned = (rawTo ?? '')
    .replace(/\+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)

  if (!cleaned) return { guestName: '', inviteCode: '' }

  const match = cleaned.match(INVITE_CODE_SUFFIX_RE)
  if (!match) return { guestName: '', inviteCode: '' }

  const guestName = cleaned
    .slice(0, match.index)
    .replace(/[-_]+$/, '')
    .trim()
  const inviteCode = match[1]
  return { guestName, inviteCode }
}

export async function fetchPublicInvitationMeta(): Promise<PublicInvitationMeta> {
  const now = Date.now()
  if (cachedSettings && cachedSettings.expiresAt > now) {
    return cachedSettings.data
  }

  const { url, key } = getSupabaseEnv()
  if (!url || !key) return DEFAULT_META

  try {
    const res = await fetch(
      `${url}/rest/v1/invitation_settings?id=eq.default&select=config`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(2500),
      },
    )

    if (!res.ok) return DEFAULT_META
    const rows = (await res.json()) as Array<{
      config?: Partial<PublicInvitationMeta>
    }>
    const cfg = rows?.[0]?.config ?? {}

    const merged: PublicInvitationMeta = {
      scriptTitle: cfg.scriptTitle?.trim() || DEFAULT_META.scriptTitle,
      vietnameseTitle:
        cfg.vietnameseTitle?.trim() || DEFAULT_META.vietnameseTitle,
      graduateName: cfg.graduateName?.trim() || DEFAULT_META.graduateName,
      university: cfg.university?.trim() || DEFAULT_META.university,
      venueName: cfg.venueName?.trim() || DEFAULT_META.venueName,
      venueAddress: cfg.venueAddress?.trim() || DEFAULT_META.venueAddress,
      dateDots: cfg.dateDots?.trim() || DEFAULT_META.dateDots,
      dateDisplay: cfg.dateDisplay?.trim() || DEFAULT_META.dateDisplay,
      timeDisplay: cfg.timeDisplay?.trim() || DEFAULT_META.timeDisplay,
      morningTimeDisplay:
        cfg.morningTimeDisplay?.trim() || DEFAULT_META.morningTimeDisplay,
      afternoonTimeDisplay:
        cfg.afternoonTimeDisplay?.trim() || DEFAULT_META.afternoonTimeDisplay,
    }

    cachedSettings = { data: merged, expiresAt: now + SETTINGS_TTL_MS }
    return merged
  } catch {
    return cachedSettings?.data ?? DEFAULT_META
  }
}

async function verifyGuestViaSupabase(
  guestName: string,
  inviteCode: string,
): Promise<{
  valid: boolean
  guestName?: string
  inviteCode?: string
  inviteSession?: GuestInviteSession
}> {
  const { url, key } = getSupabaseEnv()
  if (!url || !key || !guestName || !inviteCode) return { valid: false }

  try {
    const res = await fetch(`${url}/rest/v1/rpc/verify_guest_invite`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        p_guest_name: guestName,
        p_invite_code: inviteCode,
      }),
      signal: AbortSignal.timeout(2500),
    })

    if (!res.ok) return { valid: false }
    const data = (await res.json()) as {
      valid?: boolean
      guestName?: string
      inviteCode?: string
      inviteSession?: string
    }
    if (data?.valid && data.guestName && data.inviteCode) {
      return {
        valid: true,
        guestName: data.guestName.trim(),
        inviteCode: data.inviteCode.trim(),
        inviteSession: normalizeSession(data.inviteSession),
      }
    }
    return { valid: false }
  } catch {
    return { valid: false }
  }
}

export function resolveSessionTime(
  meta: PublicInvitationMeta,
  session: GuestInviteSession,
): string {
  if (session === 'morning') return meta.morningTimeDisplay
  if (session === 'afternoon') return meta.afternoonTimeDisplay
  return meta.timeDisplay
}

function slugifyVietnameseName(guestName: string): string {
  return guestName
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Đ/g, 'D')
    .replace(/đ/g, 'd')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function resolveOgGroupContext(
  rawGroup: string | null | undefined,
  rawSession?: string | null | undefined,
): Promise<ResolvedOgGuestContext> {
  const meta = await fetchPublicInvitationMeta()
  const groupName = sanitizeGroupName(rawGroup)
  if (!groupName) {
    return {
      isPersonalized: false,
      isGroup: false,
      guestName: 'Bạn thân mến',
      inviteCode: '',
      session: 'all',
      sessionTimeDisplay: meta.timeDisplay,
      canonicalTo: '',
      groupOgToken: '',
      meta,
    }
  }

  const session = normalizeSession(rawSession)
  return {
    isPersonalized: true,
    isGroup: true,
    guestName: groupName,
    inviteCode: '',
    session,
    sessionTimeDisplay: resolveSessionTime(meta, session),
    canonicalTo: '',
    groupOgToken: encodeGroupOgToken(groupName),
    meta,
  }
}

export async function resolveOgGuestContext(
  rawTo: string | null | undefined,
): Promise<ResolvedOgGuestContext> {
  const parsed = parseInviteToParam(rawTo)
  const [meta, verification] = await Promise.all([
    fetchPublicInvitationMeta(),
    parsed.guestName && parsed.inviteCode
      ? verifyGuestViaSupabase(parsed.guestName, parsed.inviteCode)
      : Promise.resolve({ valid: false as const }),
  ])

  if (verification.valid && verification.guestName && verification.inviteCode) {
    const session = verification.inviteSession ?? 'all'
    const slugName =
      slugifyVietnameseName(verification.guestName) || verification.guestName
    return {
      isPersonalized: true,
      isGroup: false,
      guestName: verification.guestName,
      inviteCode: verification.inviteCode,
      session,
      sessionTimeDisplay: resolveSessionTime(meta, session),
      canonicalTo: `${slugName}-${verification.inviteCode}`,
      groupOgToken: '',
      meta,
    }
  }

  return {
    isPersonalized: false,
    isGroup: false,
    guestName: 'Bạn thân mến',
    inviteCode: '',
    session: 'all',
    sessionTimeDisplay: meta.timeDisplay,
    canonicalTo: '',
    groupOgToken: '',
    meta,
  }
}
