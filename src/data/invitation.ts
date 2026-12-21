export interface LedgerEntry {
  id: string
  target: number
  format: 'dot-thousands' | 'plus' | 'zero-padded'
  description: string
  sketchSrc: string
  sketchAlt: string
  sketchIsTransparent?: boolean
}

export interface PolaroidMemory {
  id: string
  src: string
  alt: string
  caption: string
}

export interface TimelineItem {
  time: string
  description: string
}

export interface DresscodeSwatch {
  name: string
  hex: string
  tip: string
}

export interface GuestbookWish {
  id: string
  author: string
  message: string
  createdAt: string
}

export const INVITATION_INFO = {
  salutation: 'Thân gửi,',
  defaultGuestName: 'Bạn thân mến',
  openHint: 'Chạm dấu sáp để mở thiệp',
  eyebrow: 'Thư mời tham dự',
  title: 'Lễ Tốt Nghiệp',
  graduateName: '[Tên của bạn]',
  university: 'Đại học Quốc Gia TP.HCM',
  dateTime: 'Chủ Nhật, 15.08.2027 — 08:30',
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
      sketchSrc: '/assets/sketch-calendar-sun.png',
      sketchAlt: 'Minh họa sổ tay mở dưới mái vòm sân trường buổi sớm',
    },
    {
      id: 'nights',
      target: 300,
      format: 'plus',
      description: 'Đêm chạy deadline cùng cà phê đá và những cuộc gọi nhóm',
      sketchSrc: '/assets/sketch-iced-coffee.png',
      sketchAlt: 'Minh họa ly cà phê sữa đá cạnh đèn bàn đêm khuya',
    },
    {
      id: 'diploma',
      target: 1,
      format: 'zero-padded',
      description: 'Tấm bằng khép lại trọn vẹn thanh xuân giảng đường',
      sketchSrc: '/assets/grad-cap-sticker.png',
      sketchAlt: 'Minh họa mũ cử nhân xanh Navy tua rua vàng đồng',
      sketchIsTransparent: true,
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

export const EVENT_TICKET = {
  eyebrow: 'Thông tin buổi lễ',
  dateDisplay: 'Chủ Nhật, 15.08.2027',
  timeDisplay: '08:30 — 13:00',
  startIso: '2027-08-15T08:30:00+07:00',
  endIso: '2027-08-15T13:00:00+07:00',
  venueName: 'Hội trường Trần Chí Đáo',
  venueAddress: 'Khu đô thị Đại học Quốc Gia TP.HCM, TP. Thủ Đức',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Dai+hoc+Quoc+Gia+TP+HCM',
  calendarTitle: 'Lễ Tốt Nghiệp — [Tên của bạn]',
  calendarDescription:
    'Trân trọng kính mời bạn đến chung vui trong Lễ Tốt Nghiệp tại Hội trường Trần Chí Đáo, Đại học Quốc Gia TP.HCM.',
  calendarFilename: 'le-tot-nghiep-2027.ics',
  timeline: [
    {
      time: '08:30',
      description:
        'Lễ trao bằng chính thức (nhớ vỗ tay to lúc mình lên sân khấu nhé)',
    },
    {
      time: '10:00',
      description: 'Chụp ảnh kỷ niệm tại sảnh chính & khuôn viên trường',
    },
    {
      time: '11:30',
      description: 'Bữa trưa thân mật ăn mừng cùng gia đình và bạn bè',
    },
  ] satisfies TimelineItem[],
  dresscodeHeading: 'Gợi ý trang phục',
  dresscodeNote:
    'Trang phục sáng màu hoặc trung tính để cả nhóm lên ảnh thật ăn ý nhé.',
  dresscodeSwatches: [
    {
      name: 'Trắng kem',
      hex: '#F4EFE6',
      tip: 'Nhẹ nhàng và bắt sáng rất đẹp dưới nắng sân trường buổi sáng.',
    },
    {
      name: 'Be ấm',
      hex: '#D8C7B2',
      tip: 'Thanh lịch, cổ điển, rất hợp tông kiến trúc và ánh nắng chiều.',
    },
    {
      name: 'Xanh Navy',
      hex: '#1B2A4A',
      tip: 'Gọn gàng, tôn da, đứng cạnh áo cử nhân lên hình cực kỳ ăn ý.',
    },
  ] satisfies DresscodeSwatch[],
} as const

export const DEFAULT_GUESTBOOK_WISHES: GuestbookWish[] = [
  {
    id: 'wish-seed-1',
    author: 'Hải Đăng',
    message:
      'Cuối cùng cũng thoát kiếp chạy deadline tới 2 giờ sáng rồi nha bạn mình. Hôm đó mình qua sớm giữ góc đẹp chụp cho vài tấm để đời.',
    createdAt: '2027-08-01T09:00:00+07:00',
  },
  {
    id: 'wish-seed-2',
    author: 'Thảo My',
    message:
      'Chúc mừng tân cử nhân khép lại bốn năm thật rực rỡ. Giữ sức tới trưa ăn mừng thật đã nhé, lâu lắm rồi cả nhóm mới tụ đông đủ.',
    createdAt: '2027-08-02T14:20:00+07:00',
  },
  {
    id: 'wish-seed-3',
    author: 'Tuấn Kiệt',
    message:
      'Bốn năm loáng cái đã xong, cảm ơn vì luôn gánh mình qua mấy mùa đồ án căng não. Chắc chắn có mặt vỗ tay to nhất hội trường.',
    createdAt: '2027-08-03T18:45:00+07:00',
  },
]

export const CLOSING_SECTION = {
  heading: 'Cảm ơn vì đã là một phần thanh xuân',
  message:
    'Sự hiện diện của bạn trong ngày đặc biệt này là món quà tốt nghiệp ý nghĩa nhất. Hẹn gặp bạn dưới nắng sớm sân trường.',
  buttonLabel: 'Tung mũ chúc mừng',
  easterEggNote:
    'Cảm ơn bạn đã cổ vũ nhiệt tình tới tận đây — hôm lễ nhớ đứng thật gần để mình chụp riêng một tấm thật đẹp nhé.',
} as const

export function getRawGuestNameFromUrl(): string {
  if (typeof window === 'undefined') {
    return ''
  }

  return new URLSearchParams(window.location.search).get('to')?.trim() ?? ''
}

export function getGuestNameFromUrl(): string {
  const raw = getRawGuestNameFromUrl()
  return raw ? raw : INVITATION_INFO.defaultGuestName
}
