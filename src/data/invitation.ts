export interface LedgerEntry {
  id: string
  target: number
  format: 'dot-thousands' | 'plus' | 'zero-padded'
  description: string
}

export interface PolaroidMemory {
  id: string
  src: string
  alt: string
  caption: string
}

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

export const JOURNEY_SECTION = {
  period: '2022 — 2026',
  heading: 'Bốn năm gói gọn',
  closingNote:
    'Mọi thứ đã gần như xong xuôi hết rồi — chỉ còn thiếu đúng một tấm ảnh chụp cùng bạn nữa thôi.',
  entries: [
    {
      id: 'days',
      target: 1460,
      format: 'dot-thousands',
      description: 'Ngày đi từ sinh viên năm nhất còn bỡ ngỡ đến hôm nay',
    },
    {
      id: 'nights',
      target: 300,
      format: 'plus',
      description: 'Đêm chạy deadline cùng cà phê đá và những cuộc gọi nhóm',
    },
    {
      id: 'diploma',
      target: 1,
      format: 'zero-padded',
      description: 'Tấm bằng khép lại trọn vẹn thanh xuân giảng đường',
    },
  ] satisfies LedgerEntry[],
} as const

export const POLAROID_MEMORIES: PolaroidMemory[] = [
  {
    id: 'polaroid-1',
    src: '/assets/polaroid-1.png',
    alt: 'Bàn học đêm khuya với ánh đèn bàn ấm và ly cà phê đá',
    caption: 'Những đêm đèn bàn sáng đến 2 giờ sáng',
  },
  {
    id: 'polaroid-2',
    src: '/assets/polaroid-2.png',
    alt: 'Những người bạn đại học cùng dạo bước dưới mái vòm sân trường',
    caption: 'May mà bốn năm đại học không phải đi một mình',
  },
  {
    id: 'polaroid-3',
    src: '/assets/polaroid-3.png',
    alt: 'Mũ cử nhân và cuộn bằng tốt nghiệp đặt trên bàn gỗ nắng nhẹ',
    caption: 'Và rồi ngày đội chiếc mũ này cũng tới',
  },
]

export function getGuestNameFromUrl(): string {
  if (typeof window === 'undefined') {
    return INVITATION_INFO.defaultGuestName
  }

  const raw = new URLSearchParams(window.location.search).get('to')
  const cleaned = raw?.trim()
  return cleaned ? cleaned : INVITATION_INFO.defaultGuestName
}
