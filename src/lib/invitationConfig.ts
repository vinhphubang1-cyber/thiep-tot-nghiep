import customOverrides from '../data/customInvitation.json'
import {
  BEFORE_AFTER_MEMORY,
  CLOSING_SECTION,
  EVENT_TICKET,
  FILM_FRAMES,
  INVITATION_INFO,
  LOOKBOOK_GALLERY,
  MILESTONE_HIGHLIGHTS,
  type DresscodeSwatch,
  type FilmFrame,
  type LookbookPhoto,
  type TimelineItem,
} from '../data/invitation'

export interface MilestoneItem {
  value: string
  label: string
}

export interface InvitationConfig {
  // Cover & Hero
  topLineLeft: string
  topLineCenter: string
  topLineRight: string
  scriptTitle: string
  vietnameseTitle: string
  graduateName: string
  degreeLine: string
  university: string
  defaultGuestName: string
  audioTitle: string

  // Intro & Spread
  introQuote: string
  spreadBadgeLeft: string
  spreadBadgeRight: string
  spreadCaptionRight: string
  milestones: MilestoneItem[]

  // Secret Gold-Foil Scratch Card (supports {ten} placeholder)
  secretNoteEyebrow: string
  secretNoteTemplate: string

  // Kodak Film Strip & Before/After & Lookbook
  filmMarqueeText: string
  filmFrames: FilmFrame[]
  beforeAfter: {
    beforeSrc: string
    beforeAlt: string
    beforeLabel: string
    afterSrc: string
    afterAlt: string
    afterLabel: string
    caption: string
  }
  lookbookGallery: LookbookPhoto[]

  // Event Date, Time, Countdown, Calendar, Map, Timeline & Dresscode
  dateDots: string
  dateDisplay: string
  timeDisplay: string
  startIso: string
  endIso: string
  calendarMonthLabel: string
  calendarYear: number
  calendarMonthIndex: number
  calendarHighlightDay: number
  venueName: string
  venueAddress: string
  googleMapsUrl: string
  googleMapsEmbedUrl: string
  calendarTitle: string
  calendarDescription: string
  calendarFilename: string
  timeline: TimelineItem[]
  dresscodeHeading: string
  dresscodeNote: string
  dresscodeSwatches: DresscodeSwatch[]

  // Closing Footer
  closingScriptWord: string
  closingMessage: string

  // Fixed Photo Paths (kept editable for advanced use)
  heroImage: string
  spreadLeftImage: string
  spreadRightImage: string
  closingImage: string
  audioSrc: string
}

const STORAGE_KEY = 'thiep_tot_nghiep_custom_config_v1'

export const DEFAULT_INVITATION_CONFIG: InvitationConfig = {
  topLineLeft: INVITATION_INFO.topLineLeft,
  topLineCenter: INVITATION_INFO.topLineCenter,
  topLineRight: INVITATION_INFO.topLineRight,
  scriptTitle: INVITATION_INFO.scriptTitle,
  vietnameseTitle: INVITATION_INFO.vietnameseTitle,
  graduateName: INVITATION_INFO.graduateName,
  degreeLine: INVITATION_INFO.degreeLine,
  university: INVITATION_INFO.university,
  defaultGuestName: INVITATION_INFO.defaultGuestName,
  audioTitle: INVITATION_INFO.audioTitle,

  introQuote: INVITATION_INFO.introQuote,
  spreadBadgeLeft: '2022 — 2026',
  spreadBadgeRight: 'CHAPTER 04',
  spreadCaptionRight: 'Bốn năm không quá dài, nhưng đủ để nhớ cả đời.',
  milestones: MILESTONE_HIGHLIGHTS.map((m) => ({ ...m })),

  secretNoteEyebrow: 'SECRET NOTE · BÍ MẬT NHỎ',
  secretNoteTemplate:
    'Cảm ơn {ten} đã là một mảnh ghép thật đáng quý trong bốn năm thanh xuân. Hôm đó nhớ giữ một nụ cười thật tươi để tụi mình chụp chung một bức ảnh để đời nhé!',

  filmMarqueeText:
    'CLASS OF 2026  ·  GRADUATION MEMORIES  ·  ANALOG 35MM  ·  15.08.2027  ·  ',
  filmFrames: FILM_FRAMES.map((f) => ({ ...f })),
  beforeAfter: { ...BEFORE_AFTER_MEMORY },
  lookbookGallery: LOOKBOOK_GALLERY.map((l) => ({ ...l })),

  dateDots: INVITATION_INFO.dateDots,
  dateDisplay: EVENT_TICKET.dateDisplay,
  timeDisplay: EVENT_TICKET.timeDisplay,
  startIso: EVENT_TICKET.startIso,
  endIso: EVENT_TICKET.endIso,
  calendarMonthLabel: EVENT_TICKET.calendarMonthLabel,
  calendarYear: EVENT_TICKET.calendarYear,
  calendarMonthIndex: EVENT_TICKET.calendarMonthIndex,
  calendarHighlightDay: EVENT_TICKET.calendarHighlightDay,
  venueName: EVENT_TICKET.venueName,
  venueAddress: EVENT_TICKET.venueAddress,
  googleMapsUrl: EVENT_TICKET.googleMapsUrl,
  googleMapsEmbedUrl: EVENT_TICKET.googleMapsEmbedUrl,
  calendarTitle: EVENT_TICKET.calendarTitle,
  calendarDescription: EVENT_TICKET.calendarDescription,
  calendarFilename: EVENT_TICKET.calendarFilename,
  timeline: EVENT_TICKET.timeline.map((t) => ({ ...t })),
  dresscodeHeading: EVENT_TICKET.dresscodeHeading,
  dresscodeNote: EVENT_TICKET.dresscodeNote,
  dresscodeSwatches: EVENT_TICKET.dresscodeSwatches.map((s) => ({ ...s })),

  closingScriptWord: CLOSING_SECTION.scriptWord,
  closingMessage: CLOSING_SECTION.message,

  heroImage: INVITATION_INFO.heroImage,
  spreadLeftImage: INVITATION_INFO.spreadLeftImage,
  spreadRightImage: INVITATION_INFO.spreadRightImage,
  closingImage: INVITATION_INFO.closingImage,
  audioSrc: INVITATION_INFO.audioSrc,
}

export function mergeInvitationConfig(
  base: InvitationConfig,
  override: Partial<InvitationConfig> | null | undefined,
): InvitationConfig {
  if (!override || typeof override !== 'object') return base
  return {
    ...base,
    ...override,
    beforeAfter: {
      ...base.beforeAfter,
      ...(override.beforeAfter ?? {}),
    },
    milestones:
      Array.isArray(override.milestones) && override.milestones.length > 0
        ? override.milestones
        : base.milestones,
    filmFrames:
      Array.isArray(override.filmFrames) && override.filmFrames.length > 0
        ? override.filmFrames
        : base.filmFrames,
    lookbookGallery:
      Array.isArray(override.lookbookGallery) &&
      override.lookbookGallery.length > 0
        ? override.lookbookGallery
        : base.lookbookGallery,
    timeline:
      Array.isArray(override.timeline) && override.timeline.length > 0
        ? override.timeline
        : base.timeline,
    dresscodeSwatches:
      Array.isArray(override.dresscodeSwatches) &&
      override.dresscodeSwatches.length > 0
        ? override.dresscodeSwatches
        : base.dresscodeSwatches,
  }
}

export function loadInvitationConfig(): InvitationConfig {
  const withDisk = mergeInvitationConfig(
    DEFAULT_INVITATION_CONFIG,
    customOverrides as Partial<InvitationConfig>,
  )
  if (typeof window === 'undefined') return withDisk

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return withDisk
    const parsed = JSON.parse(raw) as Partial<InvitationConfig>
    return mergeInvitationConfig(withDisk, parsed)
  } catch {
    return withDisk
  }
}

export async function saveInvitationConfig(
  config: InvitationConfig,
): Promise<{ savedToDisk: boolean }> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    } catch {
      // Ignore storage error
    }
  }

  try {
    const res = await fetch('/__host/save-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    })
    if (res.ok) {
      const data = (await res.json()) as { savedToDisk?: boolean }
      return { savedToDisk: Boolean(data.savedToDisk) }
    }
  } catch {
    // Production static hosting does not expose the local Vite save endpoint
  }

  return { savedToDisk: false }
}

export async function resetInvitationConfig(): Promise<{
  savedToDisk: boolean
}> {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY)
  }

  try {
    const res = await fetch('/__host/save-config', { method: 'DELETE' })
    if (res.ok) {
      return { savedToDisk: true }
    }
  } catch {
    // Ignore when not running on local Vite dev server
  }

  return { savedToDisk: false }
}

const VI_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
]

/** Auto-computes Vietnamese date strings & calendar fields from a YYYY-MM-DDTHH:mm local datetime */
export function deriveDateFieldsFromLocalDatetime(localDt: string): Partial<InvitationConfig> | null {
  if (!localDt || !localDt.includes('T')) return null
  const [datePart, timePart] = localDt.split('T')
  const [yStr, mStr, dStr] = datePart.split('-')
  const year = Number.parseInt(yStr, 10)
  const month = Number.parseInt(mStr, 10)
  const day = Number.parseInt(dStr, 10)
  if (!year || !month || !day) return null

  const jsDate = new Date(year, month - 1, day)
  const weekday = VI_WEEKDAYS[jsDate.getDay()] ?? 'Chủ Nhật'
  const dd = String(day).padStart(2, '0')
  const mm = String(month).padStart(2, '0')
  const hhmm = (timePart || '08:30').slice(0, 5)

  // Default end time = +4.5 hours
  const [hStr, minStr] = hhmm.split(':')
  const startMins = Number(hStr || 8) * 60 + Number(minStr || 30)
  const endMins = Math.min(23 * 60 + 45, startMins + 270)
  const endH = String(Math.floor(endMins / 60)).padStart(2, '0')
  const endM = String(endMins % 60).padStart(2, '0')

  return {
    startIso: `${yStr}-${mm}-${dd}T${hhmm}:00+07:00`,
    endIso: `${yStr}-${mm}-${dd}T${endH}:${endM}:00+07:00`,
    dateDots: `${dd} . ${mm} . ${year}`,
    dateDisplay: `${weekday}, ${dd}.${mm}.${year}`,
    timeDisplay: `${hhmm} — ${endH}:${endM}`,
    calendarMonthLabel: `Tháng ${mm} · ${year}`,
    calendarYear: year,
    calendarMonthIndex: month - 1,
    calendarHighlightDay: day,
  }
}

export function isoToLocalDatetimeInput(iso: string): string {
  const match = iso.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/)
  return match ? match[1] : '2027-08-15T08:30'
}

export function buildGoogleMapsEmbedFromQuery(query: string): string {
  const cleaned = query.trim()
  if (!cleaned) return EVENT_TICKET.googleMapsEmbedUrl
  return `https://maps.google.com/maps?q=${encodeURIComponent(cleaned)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
}
