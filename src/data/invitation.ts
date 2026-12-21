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
  heroImage: '/assets/hero-photo.jpg',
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
    id: 'memory-1',
    src: '/assets/memory-1.jpg',
    alt: 'Bàn gỗ mở sổ tay ghi chép bên ly cà phê đen trong những buổi làm bài khuya',
    caption: 'Những đêm đèn bàn sáng đến 2 giờ sáng',
  },
  {
    id: 'memory-2',
    src: '/assets/memory-2.jpg',
    alt: 'Ánh nắng chiều đổ bóng dọc hành lang kiến trúc giảng đường',
    caption: 'May mà bốn năm đại học không phải đi một mình',
  },
  {
    id: 'memory-3',
    src: '/assets/memory-3.jpg',
    alt: 'Khoảnh khắc khoác áo lễ phục và đội mũ cử nhân dưới bầu trời hoàng hôn',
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
      description: 'Lễ trao bằng chính thức tại hội trường lớn',
    },
    {
      time: '10:00',
      description: 'Chụp ảnh kỷ niệm tại sảnh chính & khuôn viên trường',
    },
    {
      time: '11:30',
      description: 'Bữa trưa thân mật cùng gia đình và những người bạn thân',
    },
  ] satisfies TimelineItem[],
  dresscodeHeading: 'Gợi ý trang phục',
  dresscodeNote:
    'Trang phục tông sáng hoặc trung tính tối giản để cả nhóm lên ảnh thật hài hòa.',
  dresscodeSwatches: [
    {
      name: 'Trắng ngà',
      hex: '#F3F0EA',
      tip: 'Thanh thoát và sáng khuôn mặt dưới ánh nắng buổi sớm ở khuôn viên trường.',
    },
    {
      name: 'Xám đá ấm',
      hex: '#C7BFB3',
      tip: 'Nhã nhặn, hiện đại và rất ăn ảnh khi đứng cùng kiến trúc hội trường.',
    },
    {
      name: 'Đen mực',
      hex: '#1C1F26',
      tip: 'Chín chắn, tối giản và đồng điệu tuyệt đối bên áo lễ phục tốt nghiệp.',
    },
  ] satisfies DresscodeSwatch[],
} as const

export const DEFAULT_GUESTBOOK_WISHES: GuestbookWish[] = [
  {
    id: 'wish-seed-1',
    author: 'Hải Đăng',
    message:
      'Cuối cùng cũng khép lại những đêm chạy deadline tới 2 giờ sáng rồi. Hôm đó mình qua sớm giữ chỗ chụp vài tấm ảnh thật chỉn chu làm kỷ niệm.',
    createdAt: '2027-08-01T09:00:00+07:00',
  },
  {
    id: 'wish-seed-2',
    author: 'Thảo My',
    message:
      'Chúc mừng bạn bước sang một chặng đường mới thật vững vàng và rực rỡ. Hẹn gặp nhau sáng hôm ấy, cả nhóm lâu rồi mới có dịp đông đủ thế này.',
    createdAt: '2027-08-02T14:20:00+07:00',
  },
  {
    id: 'wish-seed-3',
    author: 'Tuấn Kiệt',
    message:
      'Bốn năm trôi nhanh thật, cảm ơn vì đã luôn đồng hành qua những mùa đồ án đáng nhớ nhất. Chắc chắn mình sẽ có mặt chung vui từ sớm.',
    createdAt: '2027-08-03T18:45:00+07:00',
  },
]

export const CLOSING_SECTION = {
  eyebrow: 'Lời cảm ơn',
  heading: 'Cảm ơn vì đã đồng hành cùng những năm tháng trưởng thành',
  message:
    'Sự có mặt của bạn trong buổi sáng hôm ấy là điều ý nghĩa nhất để khép lại hành trình bốn năm đại học thật trọn vẹn.',
  shareLabel: 'Sao chép liên kết thiệp',
  shareCopiedLabel: 'Đã sao chép liên kết',
  backToTopLabel: 'Trở lại đầu trang',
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
