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
import { supabase } from './supabaseClient'

export interface MilestoneItem {
  value: string
  label: string
}

export interface AchievementItem {
  year: string
  title: string
  detail: string
}

export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    year: '2026 · TỐT NGHIỆP',
    title: 'Cử nhân Loại Giỏi',
    detail: 'GPA 3.72/4.0 · Khóa luận tốt nghiệp đạt 9.4/10',
  },
  {
    year: '2026 · DANH HIỆU',
    title: 'Sinh viên 5 Tốt cấp Trường',
    detail: 'Ghi nhận toàn diện học tập, rèn luyện và hội nhập',
  },
  {
    year: '2026 · DỰ ÁN',
    title: 'Top 5 Đồ án Tiêu biểu Khoa',
    detail: 'Trưng bày tại Triển lãm Sản phẩm Tốt nghiệp 2026',
  },
  {
    year: '2025 · GIẢI THƯỞNG',
    title: 'Giải Nhất NCKH cấp Trường',
    detail: 'Đề tài ứng dụng thiết kế & công nghệ sáng tạo',
  },
  {
    year: '2025 · CUỘC THI',
    title: 'Á quân Cuộc thi Học thuật Toàn quốc',
    detail: 'Vượt qua hơn 120 đội thi sinh viên trên cả nước',
  },
  {
    year: '2025 · HỌC BỔNG',
    title: 'Học bổng Doanh nghiệp Đồng hành',
    detail: 'Suất học bổng tài năng trẻ dành cho top 5% toàn khóa',
  },
  {
    year: '2025 · BÀI BÁO',
    title: 'Đồng tác giả Kỷ yếu Hội thảo Khoa học',
    detail: 'Công bố nghiên cứu tại Hội thảo Sinh viên NCKH',
  },
  {
    year: '2024 · HỌC BỔNG',
    title: 'Học bổng Khuyến khích 6 Học kỳ',
    detail: 'Duy trì phong độ học tập xuất sắc xuyên suốt 3 năm',
  },
  {
    year: '2024 · THỰC TẬP',
    title: 'Thực tập sinh Xuất sắc tại Doanh nghiệp',
    detail: 'Hoàn thành sớm 2 dự án thực tế cùng đội ngũ sản phẩm',
  },
  {
    year: '2024 · GIẢI THƯỞNG',
    title: 'Giải Nhì Hackathon Sinh viên',
    detail: '48 giờ xây dựng sản phẩm hoàn chỉnh từ ý tưởng',
  },
  {
    year: '2024 · LÃNH ĐẠO',
    title: 'Trưởng ban Chuyên môn CLB Học thuật',
    detail: 'Dẫn dắt 25 thành viên tổ chức chuỗi workshop cấp Khoa',
  },
  {
    year: '2023 · HOẠT ĐỘNG',
    title: 'Chiến sĩ Tiêu biểu Mùa Hè Xanh',
    detail: 'Tham gia tình nguyện xây dựng sân chơi cho trẻ em',
  },
  {
    year: '2023 · CHỨNG CHỈ',
    title: 'Chứng chỉ Ngoại ngữ Quốc tế',
    detail: 'Hoàn thành chuẩn đầu ra sớm hơn 2 năm so với tiến độ',
  },
  {
    year: '2023 · CUỘC THI',
    title: 'Giải Khuyến khích Ý tưởng Sáng tạo',
    detail: 'Lần đầu bước lên sân khấu thuyết trình trước ban giám khảo',
  },
  {
    year: '2022 · KHỞI ĐẦU',
    title: 'Top 10 Điểm Đầu vào Chuyên ngành',
    detail: 'Cột mốc đầu tiên mở ra hành trình bốn năm giảng đường',
  },
]

export interface InvitationConfig {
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

  introQuote: string
  spreadBadgeLeft: string
  spreadBadgeRight: string
  spreadCaptionRight: string
  milestones: MilestoneItem[]

  achievementsScriptTitle: string
  achievementsTitle: string
  achievementsSubtitle: string
  achievementsQuote: string
  achievementsCutoutImage: string
  achievements: AchievementItem[]

  secretNoteEyebrow: string
  secretNoteTemplate: string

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

  dateDots: string
  dateDisplay: string
  timeDisplay: string
  morningTimeDisplay: string
  afternoonTimeDisplay: string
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

  closingScriptWord: string
  closingMessage: string

  introCoverImage: string
  heroImage: string
  spreadLeftImage: string
  spreadRightImage: string
  closingImage: string
  audioSrc: string
  trackNotes: Record<string, string>
  trackLyrics: Record<string, string>
}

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

  achievementsScriptTitle: 'Highlights',
  achievementsTitle: 'Dấu ấn bốn năm',
  achievementsSubtitle:
    'Những cột mốc nhỏ gói trọn cả một hành trình trưởng thành rực rỡ.',
  achievementsQuote:
    'Bốn năm không chỉ là tấm bằng, mà là phiên bản vững vàng hơn của chính mình.',
  achievementsCutoutImage: '/assets/stickers/pbv-cutout.png',
  achievements: DEFAULT_ACHIEVEMENTS.map((a) => ({ ...a })),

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
  morningTimeDisplay: '08:30 — 12:00',
  afternoonTimeDisplay: '13:30 — 17:00',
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

  introCoverImage: INVITATION_INFO.introCoverImage,
  heroImage: INVITATION_INFO.heroImage,
  spreadLeftImage: INVITATION_INFO.spreadLeftImage,
  spreadRightImage: INVITATION_INFO.spreadRightImage,
  closingImage: INVITATION_INFO.closingImage,
  audioSrc: INVITATION_INFO.audioSrc,
  trackNotes: {},
  trackLyrics: {},
}

export function mergeInvitationConfig(
  base: InvitationConfig,
  override: Partial<InvitationConfig> | null | undefined,
): InvitationConfig {
  if (!override || typeof override !== 'object') return base
  return {
    ...base,
    ...override,
    morningTimeDisplay:
      override.morningTimeDisplay?.trim() || base.morningTimeDisplay,
    afternoonTimeDisplay:
      override.afternoonTimeDisplay?.trim() || base.afternoonTimeDisplay,
    introCoverImage:
      override.introCoverImage?.trim() || base.introCoverImage,
    beforeAfter: {
      ...base.beforeAfter,
      ...(override.beforeAfter ?? {}),
    },
    milestones:
      Array.isArray(override.milestones) && override.milestones.length > 0
        ? override.milestones
        : base.milestones,
    achievements:
      Array.isArray(override.achievements) && override.achievements.length > 0
        ? override.achievements
        : base.achievements,
    achievementsCutoutImage:
      override.achievementsCutoutImage?.trim() || base.achievementsCutoutImage,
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
    trackNotes:
      override.trackNotes && typeof override.trackNotes === 'object'
        ? { ...base.trackNotes, ...override.trackNotes }
        : base.trackNotes,
    trackLyrics:
      override.trackLyrics && typeof override.trackLyrics === 'object'
        ? { ...base.trackLyrics, ...override.trackLyrics }
        : base.trackLyrics,
  }
}

export function loadInvitationConfig(): InvitationConfig {
  return DEFAULT_INVITATION_CONFIG
}

/** Fetches the live invitation content directly from Supabase Postgres */
export async function fetchInvitationConfigFromDb(): Promise<InvitationConfig> {
  if (!supabase) return DEFAULT_INVITATION_CONFIG
  try {
    const { data, error } = await supabase
      .from('invitation_settings')
      .select('config')
      .eq('id', 'default')
      .maybeSingle()

    if (error || !data?.config) return DEFAULT_INVITATION_CONFIG
    return mergeInvitationConfig(
      DEFAULT_INVITATION_CONFIG,
      data.config as Partial<InvitationConfig>,
    )
  } catch {
    return DEFAULT_INVITATION_CONFIG
  }
}

/** Persists customized invitation content to Supabase Postgres (Host session required) */
export async function saveInvitationConfigToDb(
  hostToken: string,
  config: InvitationConfig,
): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const { error } = await supabase.rpc('host_save_config', {
    p_token: hostToken,
    p_config: config,
  })
  if (error) {
    throw new Error(error.message || 'SAVE_CONFIG_FAILED')
  }
}

/** Resets invitation content in Supabase Postgres back to default template */
export async function resetInvitationConfigInDb(
  hostToken: string,
): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const { error } = await supabase.rpc('host_reset_config', {
    p_token: hostToken,
  })
  if (error) {
    throw new Error(error.message || 'RESET_CONFIG_FAILED')
  }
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

export function deriveDateFieldsFromLocalDatetime(
  localDt: string,
): Partial<InvitationConfig> | null {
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
