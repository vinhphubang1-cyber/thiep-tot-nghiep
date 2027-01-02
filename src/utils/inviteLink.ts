import {
  normalizeGuestSession,
  type GuestInviteSession,
} from './guestSession'

const LOWER_LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'

export interface ParsedInviteUrl {
  /** Raw `to` query parameter value from URL */
  rawTo: string
  /** Clean guest display name with the `-xxxxx` random token stripped */
  guestName: string
  /** Extracted 5-character alphanumeric invite suffix (empty if absent) */
  inviteCode: string
}

export interface ParsedGroupInviteUrl {
  /** Clean group display name read from `?group=` (empty if not a group invite) */
  groupName: string
  /** Ceremony session read from `?session=` (`all`, `morning`, or `afternoon`) */
  inviteSession: GuestInviteSession
}

function fnv1a32(input: string, seed = 2166136261): number {
  let hash = seed >>> 0
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619) >>> 0
  }
  return hash >>> 0
}

function createXorshift32(seed: number): () => number {
  let state = (seed || 0x9e3779b9) >>> 0
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return state >>> 0
  }
}

function buildFiveCharAlphanumeric(nextRand: () => number): string {
  // Always combine digits and letters so every 5-char token has both numbers and letters
  const digitCount = nextRand() % 2 === 0 ? 2 : 3
  const letterCount = 5 - digitCount
  const chars: string[] = []

  for (let i = 0; i < digitCount; i += 1) {
    chars.push(DIGITS[nextRand() % DIGITS.length])
  }
  for (let i = 0; i < letterCount; i += 1) {
    chars.push(LOWER_LETTERS[nextRand() % LOWER_LETTERS.length])
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = nextRand() % (i + 1)
    const tmp = chars[i]
    chars[i] = chars[j]
    chars[j] = tmp
  }

  return chars.join('')
}

/** Generates a cryptographically random 5-character alphanumeric suffix (digits + letters). */
export function generateInviteCode(): string {
  const randomBuffer = new Uint32Array(12)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(randomBuffer)
  } else {
    for (let i = 0; i < randomBuffer.length; i += 1) {
      randomBuffer[i] = Math.floor(Math.random() * 0xffffffff)
    }
  }
  let idx = 0
  return buildFiveCharAlphanumeric(() => {
    const val = randomBuffer[idx % randomBuffer.length]
    idx += 1
    return val
  })
}

/**
 * Deterministically derives a random-looking 5-character alphanumeric code from a persistent
 * Supabase record ID (UUID), keeping each guest's invite link stable across reloads and devices.
 */
export function deriveStableInviteCode(seed: string): string {
  const h1 = fnv1a32(seed, 2166136261)
  const h2 = fnv1a32(`thiep:${seed}:code`, 374761393)
  const nextRand = createXorshift32((h1 ^ Math.imul(h2, 2654435761)) >>> 0)
  return buildFiveCharAlphanumeric(nextRand)
}

/**
 * Parses a raw `?to=` parameter value such as `"Minh Anh-k7m2p"` into:
 * - `guestName`: `"Minh Anh"` (clean name for display on the invitation & RSVP)
 * - `inviteCode`: `"k7m2p"`
 *
 * Preserves real hyphenated Vietnamese names (e.g. `"Hoang-Quynh"`) without truncating them,
 * while cleanly stripping any 5-character alphanumeric invite suffix.
 */
export function parseInviteToParam(rawToValue: string): ParsedInviteUrl {
  const rawTo = rawToValue.trim()
  if (!rawTo) {
    return { rawTo: '', guestName: '', inviteCode: '' }
  }

  const match = rawTo.match(/^(.+)-([A-Za-z0-9]{5})$/)
  if (match) {
    const baseName = match[1].trim()
    const suffix = match[2]
    const hasDigit = /\d/.test(suffix)
    const looksLikeTitleCaseName = /^[A-Z][a-z]{4}$/.test(suffix)

    if (baseName.length > 0 && (hasDigit || !looksLikeTitleCaseName)) {
      return {
        rawTo,
        guestName: baseName,
        inviteCode: suffix,
      }
    }
  }

  return {
    rawTo,
    guestName: rawTo,
    inviteCode: '',
  }
}

/**
 * Converts a Vietnamese guest name into a clean, readable ASCII URL slug
 * (e.g. `"Anh Thư"` -> `"Anh-Thu"`, `"Đỗ Minh Quân"` -> `"Do-Minh-Quan"`)
 * so copied invitation links never contain ugly `%C6%B0` or `+` encoding.
 */
export function slugifyVietnameseName(guestName: string): string {
  return guestName
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Đ/g, 'D')
    .replace(/đ/g, 'd')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Sanitizes a group invite display name (collapses spaces, strips control characters, <= 80 chars). */
export function sanitizeGroupName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

/**
 * Encodes a UTF-8 Vietnamese group name into the exact `grp-<base64url>` token used by `/og/:slug.jpg`
 * so Host Studio can pre-warm the Edge CDN cover image right when copying a group link.
 */
export function encodeGroupOgToken(groupName: string): string {
  const clean = sanitizeGroupName(groupName)
  if (!clean) return ''
  try {
    const bytes = new TextEncoder().encode(clean)
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i])
    }
    const base64url = btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
    return `grp-${base64url}`
  } catch {
    return ''
  }
}

/** Formats `?to=` value as `<Clean-ASCII-Name>-<5-char random alphanumeric code>`. */
export function formatInviteToParam(
  guestName: string,
  inviteCode?: string,
): string {
  const cleanName = parseInviteToParam(guestName).guestName.trim()
  if (!cleanName) return ''
  const slugName = slugifyVietnameseName(cleanName) || cleanName
  const validCode =
    inviteCode && /^[A-Za-z0-9]{5}$/.test(inviteCode.trim())
      ? inviteCode.trim()
      : generateInviteCode()
  return `${slugName}-${validCode}`
}

/** Builds a complete personalized invitation URL with clean `?to=<Name-Slug>-<5-char code>`. */
export function buildPersonalizedInviteUrl(
  baseUrl: string,
  guestName: string,
  inviteCode?: string,
): string {
  const url = new URL(baseUrl)
  url.searchParams.delete('host')
  url.searchParams.delete('group')
  url.searchParams.delete('session')
  const formattedTo = formatInviteToParam(guestName, inviteCode)
  if (formattedTo) {
    url.searchParams.set('to', formattedTo)
  } else {
    url.searchParams.delete('to')
  }
  return url.toString()
}

/**
 * Builds a stateless shared Group Invitation URL (`?group=<Group Name>[&session=morning|afternoon]`).
 * Group links are never stored in `host_guest_links`; each member gets a fresh blank RSVP form on visit.
 */
export function buildGroupInviteUrl(
  baseUrl: string,
  groupName: string,
  session: GuestInviteSession = 'all',
): string {
  const url = new URL(baseUrl)
  url.searchParams.delete('host')
  url.searchParams.delete('to')
  const cleanGroup = sanitizeGroupName(groupName)
  if (cleanGroup) {
    url.searchParams.set('group', cleanGroup)
    if (session === 'morning' || session === 'afternoon') {
      url.searchParams.set('session', session)
    } else {
      url.searchParams.delete('session')
    }
  } else {
    url.searchParams.delete('group')
    url.searchParams.delete('session')
  }
  return url.toString()
}

/** Reads and parses `?to=` from the current browser URL. */
export function getInviteContextFromUrl(): ParsedInviteUrl {
  if (typeof window === 'undefined') {
    return { rawTo: '', guestName: '', inviteCode: '' }
  }
  const rawTo = new URLSearchParams(window.location.search).get('to') ?? ''
  return parseInviteToParam(rawTo)
}

/** Reads and parses `?group=` and `?session=` from the current browser URL. */
export function getGroupContextFromUrl(): ParsedGroupInviteUrl {
  if (typeof window === 'undefined') {
    return { groupName: '', inviteSession: 'all' }
  }
  const params = new URLSearchParams(window.location.search)
  // Individual `?to=` invite links always take precedence over `?group=`
  if (params.has('to')) {
    return { groupName: '', inviteSession: 'all' }
  }
  const rawGroup = params.get('group') ?? ''
  const groupName = sanitizeGroupName(rawGroup)
  if (!groupName) {
    return { groupName: '', inviteSession: 'all' }
  }
  return {
    groupName,
    inviteSession: normalizeGuestSession(params.get('session')),
  }
}

/** Builds either the universal `/cam-on` QR URL or a personalized `/cam-on?to=Name-xxxxx` link. */
export function buildThankYouUrl(
  baseUrl: string,
  guestName?: string,
  inviteCode?: string,
): string {
  const url = new URL(baseUrl)
  url.pathname = '/cam-on'
  url.search = ''
  url.hash = ''
  if (guestName && guestName.trim()) {
    const formattedTo = formatInviteToParam(guestName, inviteCode)
    if (formattedTo) {
      url.searchParams.set('to', formattedTo)
    }
  }
  return url.toString()
}

/** Returns true when the current browser URL targets the post-graduation Thank-You page (`/cam-on`). */
export function isThankYouRoute(): boolean {
  if (typeof window === 'undefined') return false
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase()
  if (cleanPath === '/cam-on') return true
  const thanksParam = new URLSearchParams(window.location.search).get('thanks')
  return thanksParam === '1' || thanksParam === 'true'
}

