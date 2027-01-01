import { metric } from '@vercel/functions'

const DEFAULT_TITLE = 'Lễ Tốt Nghiệp — Phú Băng Vinh'
const DEFAULT_START = '2027-01-09T09:00:00+07:00'
const DEFAULT_END = '2027-01-09T13:30:00+07:00'
const DEFAULT_LOCATION =
  'Trường Đại học Ngân hàng TP. HCM, 56 Đ. Hoàng Diệu 2, Thủ Đức, TP. HCM'
const DEFAULT_DESCRIPTION =
  'Trân trọng kính mời bạn đến chung vui trong ngày Lễ Tốt Nghiệp của Phú Băng Vinh.'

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

function clampString(raw: string | null, fallback: string, maxLen: number): string {
  const cleaned = (raw ?? '').trim()
  if (!cleaned) return fallback
  return cleaned.slice(0, maxLen)
}

function parseIsoOrFallback(raw: string | null, fallbackIso: string): Date {
  if (raw) {
    const parsed = new Date(raw)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }
  return new Date(fallbackIso)
}

function sanitizeFilename(raw: string | null): string {
  const base = (raw ?? '')
    .trim()
    .replace(/[^A-Za-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
  if (!base) return 'le-tot-nghiep.ics'
  return base.toLowerCase().endsWith('.ics') ? base : `${base}.ics`
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const ua = request.headers.get('user-agent') ?? ''
  const isIosSafari =
    /iPhone|iPad|iPod/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/Zalo|FBAN|FBAV|Instagram|BytedanceWebview|CriOS|FxiOS|EdgiOS/i.test(ua)
  const platform = isIosSafari
    ? 'ios_safari'
    : /iPhone|iPad|iPod/i.test(ua)
      ? 'ios_other'
      : /Android/i.test(ua)
        ? 'android'
        : 'desktop'

  try {
    const title = clampString(url.searchParams.get('title'), DEFAULT_TITLE, 160)
    const location = clampString(
      url.searchParams.get('location'),
      DEFAULT_LOCATION,
      260,
    )
    const description = clampString(
      url.searchParams.get('description'),
      DEFAULT_DESCRIPTION,
      600,
    )
    const filename = sanitizeFilename(url.searchParams.get('filename'))
    const start = parseIsoOrFallback(url.searchParams.get('start'), DEFAULT_START)
    const endRaw = parseIsoOrFallback(url.searchParams.get('end'), DEFAULT_END)
    const end =
      endRaw.getTime() > start.getTime()
        ? endRaw
        : new Date(start.getTime() + 2 * 60 * 60 * 1000)

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Thiep Moi Le Tot Nghiep//VI',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:le-tot-nghiep-2027@thiep-tot-nghiep',
      `DTSTAMP:${toIcsUtcTimestamp(new Date())}`,
      `DTSTART:${toIcsUtcTimestamp(start)}`,
      `DTEND:${toIcsUtcTimestamp(end)}`,
      `SUMMARY:${escapeIcsText(title)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]

    const disposition = isIosSafari ? 'inline' : 'attachment'
    metric('calendar_ics.served', 1, { outcome: 'success', platform })

    return new Response(`${lines.join('\r\n')}\r\n`, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `${disposition}; filename="${filename}"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    metric('calendar_ics.served', 1, { outcome: 'error', platform })
    return new Response('Unable to generate calendar event', { status: 500 })
  }
}
