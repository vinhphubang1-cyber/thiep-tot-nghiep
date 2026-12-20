export const INVITATION_INFO = {
  archiveHeader: 'HỒ SƠ TỐT NGHIỆP • NO. 2026',
  editionTitle: 'CHƯƠNG CUỐI: CLASS OF 2026',
  postageLabel: 'CLASS OF 2026',
  eyebrow: 'THƯ MỜI THAM DỰ',
  title: 'LỄ TỐT NGHIỆP',
  graduateName: '[Tên của bạn]',
  university: 'Đại học Quốc Gia TP.HCM',
  programNote: 'Niên khóa 2022 – 2026',
  dateLabel: 'Thứ Bảy, 15.08.2026',
  timeLabel: '08:30 — 11:30',
  venueShort: 'Hội trường A • Cơ sở chính',
  defaultGuestName: 'Người Bạn Thân Mến',
  heroImage: '/assets/hero-editorial.png',
  heroCaption: 'FIG. 01 — CHƯƠNG CUỐI • 2026',
  stampText: 'ĐÃ TỐT NGHIỆP • 2026',
  envelopePrefix: 'THƯ RIÊNG GỬI:',
  envelopeHint: 'Chạm vào dấu sáp để mở thư',
  scrollCue: 'CUỘN ĐỂ MỞ HỒ SƠ ↓',
  audioSrc: '/audio/bgm.mp3',
} as const

export function getGuestNameFromUrl(): string {
  if (typeof window === 'undefined') {
    return INVITATION_INFO.defaultGuestName
  }

  const raw = new URLSearchParams(window.location.search).get('to')
  const cleaned = raw?.trim()
  return cleaned ? cleaned : INVITATION_INFO.defaultGuestName
}
