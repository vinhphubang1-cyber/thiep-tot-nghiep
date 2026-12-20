export const INVITATION_INFO = {
  salutation: 'Thân gửi,',
  defaultGuestName: 'Bạn thân mến',
  openHint: 'Chạm để mở thiệp',
  eyebrow: 'Thư mời tham dự',
  title: 'Lễ Tốt Nghiệp',
  graduateName: '[Tên của bạn]',
  university: 'Đại học Quốc Gia TP.HCM',
  dateTime: 'Thứ Bảy, 15.08.2026 — 08:30',
  stampText: 'ĐÃ TỐT NGHIỆP',
  heroImage: '/assets/hero-editorial.png',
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
