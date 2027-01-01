import {
  loadInvitationConfig,
  type InvitationConfig,
} from '../lib/invitationConfig'
import { openCalendarActionSheet } from './mobileActions'

function toIcsUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    'T',
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
    'Z',
  ].join('')
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

export function buildCeremonyIcsContent(
  config: InvitationConfig = loadInvitationConfig(),
): string {
  const start = new Date(config.startIso)
  const end = new Date(config.endIso)
  const now = new Date()

  const location = `${config.venueName}, ${config.venueAddress}`
  const summary =
    config.calendarTitle ||
    `${config.vietnameseTitle} — ${config.graduateName}`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Thiep Moi Le Tot Nghiep//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:le-tot-nghiep-2027@thiep-tot-nghiep`,
    `DTSTAMP:${toIcsUtcTimestamp(now)}`,
    `DTSTART:${toIcsUtcTimestamp(start)}`,
    `DTEND:${toIcsUtcTimestamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(config.calendarDescription)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  return `${lines.join('\r\n')}\r\n`
}

/**
 * Standard HTTPS Google Calendar link — works seamlessly inside Zalo, Messenger,
 * Instagram, TikTok, Safari, Chrome, and Desktop with zero blob: scheme errors.
 */
export function buildGoogleCalendarUrl(
  config: InvitationConfig = loadInvitationConfig(),
): string {
  const start = new Date(config.startIso)
  const end = new Date(config.endIso)
  const location = `${config.venueName}, ${config.venueAddress}`
  const title =
    config.calendarTitle ||
    `${config.vietnameseTitle} — ${config.graduateName}`

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toIcsUtcTimestamp(start)}/${toIcsUtcTimestamp(end)}`,
    location,
    details: config.calendarDescription || '',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/**
 * Real HTTPS endpoint serving text/calendar (.ics) so iOS Safari opens Apple Calendar
 * natively and Desktop/Android Chrome downloads cleanly without blob: URLs.
 */
export function buildCalendarApiUrl(
  config: InvitationConfig = loadInvitationConfig(),
): string {
  const location = `${config.venueName}, ${config.venueAddress}`
  const title =
    config.calendarTitle ||
    `${config.vietnameseTitle} — ${config.graduateName}`

  const params = new URLSearchParams({
    title,
    start: config.startIso,
    end: config.endIso,
    location,
    description: config.calendarDescription || '',
    filename: config.calendarFilename || 'le-tot-nghiep.ics',
  })

  return `/api/calendar?${params.toString()}`
}

/**
 * Opens the editorial Save-to-Calendar sheet (Google Calendar + Apple Calendar / device calendar)
 * so guests in Zalo/Messenger iOS never encounter "Không tìm thấy ứng dụng".
 */
export function downloadCeremonyIcs(
  config: InvitationConfig = loadInvitationConfig(),
): void {
  openCalendarActionSheet(config)
}
