import type { TimelineItem } from '../data/invitation'
import type { InvitationConfig } from '../lib/invitationConfig'

export type GuestInviteSession = 'all' | 'morning' | 'afternoon'
export type TimelineSessionTag = 'morning' | 'afternoon' | 'both'

export function normalizeGuestSession(value: unknown): GuestInviteSession {
  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase()
    if (clean === 'morning' || clean === 'afternoon' || clean === 'all') {
      return clean
    }
  }
  return 'all'
}

export function normalizeTimelineSession(
  value: unknown,
): TimelineSessionTag | undefined {
  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase()
    if (clean === 'morning' || clean === 'afternoon' || clean === 'both') {
      return clean
    }
  }
  return undefined
}

/** Infers whether a timeline milestone belongs to morning (< 12:00) or afternoon (>= 12:00) when no explicit tag is stored */
export function inferTimelineItemSession(
  item: TimelineItem,
): TimelineSessionTag {
  const explicit = normalizeTimelineSession(item.session)
  if (explicit) return explicit

  const match = item.time.trim().match(/^(\d{1,2})\s*[:hH]/)
  if (match) {
    const hour = Number.parseInt(match[1], 10)
    if (Number.isFinite(hour) && hour >= 12) {
      return 'afternoon'
    }
  }
  return 'morning'
}

function parseClockTime(raw: string): { hh: string; mm: string } | null {
  const match = raw.trim().match(/^(\d{1,2})\s*[:hH]\s*(\d{2})/)
  if (!match) return null
  const h = Number.parseInt(match[1], 10)
  const m = Number.parseInt(match[2], 10)
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return {
    hh: String(h).padStart(2, '0'),
    mm: String(m).padStart(2, '0'),
  }
}

function parseClockRange(
  display: string,
): { start: { hh: string; mm: string }; end: { hh: string; mm: string } } | null {
  const parts = display
    .split(/[—–\-~]/)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length < 2) return null
  const start = parseClockTime(parts[0])
  const end = parseClockTime(parts[1])
  if (!start || !end) return null
  return { start, end }
}

function replaceIsoClock(
  iso: string,
  clock: { hh: string; mm: string },
): string {
  const datePartMatch = iso.match(/^(\d{4}-\d{2}-\d{2})/)
  const tzMatch = iso.match(/([+-]\d{2}:\d{2}|Z)$/)
  if (!datePartMatch) return iso
  const tz = tzMatch ? tzMatch[1] : '+07:00'
  return `${datePartMatch[1]}T${clock.hh}:${clock.mm}:00${tz}`
}

export function getGuestSessionLabel(session: GuestInviteSession): string {
  if (session === 'morning') return 'Buổi sáng'
  if (session === 'afternoon') return 'Buổi chiều'
  return 'Cả ngày'
}

export function getGuestSessionTimeDisplay(
  config: InvitationConfig,
  session: GuestInviteSession,
): string {
  if (session === 'morning') {
    return config.morningTimeDisplay?.trim() || '08:30 — 12:00'
  }
  if (session === 'afternoon') {
    return config.afternoonTimeDisplay?.trim() || '13:30 — 17:00'
  }
  return config.timeDisplay
}

/**
 * Returns an InvitationConfig tailored cleanly to the verified guest's assigned session:
 * - 'morning': filters timeline to morning + both items, sets morning timeDisplay & countdown/calendar ISO
 * - 'afternoon': filters timeline to afternoon + both items, sets afternoon timeDisplay & countdown/calendar ISO
 * - 'all': preserves full-day invitation settings
 */
export function applyGuestSessionToConfig(
  config: InvitationConfig,
  session: GuestInviteSession,
): InvitationConfig {
  if (session === 'all') return config

  const filteredTimeline = config.timeline.filter((item) => {
    const tag = inferTimelineItemSession(item)
    return tag === session || tag === 'both'
  })

  const effectiveTimeline =
    filteredTimeline.length > 0 ? filteredTimeline : config.timeline

  const effectiveTimeDisplay = getGuestSessionTimeDisplay(config, session)
  const parsedRange = parseClockRange(effectiveTimeDisplay)

  let startIso = config.startIso
  let endIso = config.endIso

  if (parsedRange) {
    startIso = replaceIsoClock(config.startIso, parsedRange.start)
    endIso = replaceIsoClock(config.endIso || config.startIso, parsedRange.end)
  } else if (effectiveTimeline.length > 0) {
    const firstClock = parseClockTime(effectiveTimeline[0].time)
    if (firstClock) {
      startIso = replaceIsoClock(config.startIso, firstClock)
    }
  }

  return {
    ...config,
    timeDisplay: effectiveTimeDisplay,
    startIso,
    endIso,
    timeline: effectiveTimeline,
  }
}
