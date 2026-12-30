import { getInviteContextFromUrl } from '../utils/inviteLink'

export interface FilmFrame {
  id: string
  frameCode: string
  src: string
  alt: string
  caption: string
}

export interface TimelineItem {
  time: string
  title: string
  description: string
  session?: 'morning' | 'afternoon' | 'both'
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
  roleTag?: string
  photoDataUrl?: string
  signatureDataUrl?: string
  isSeed?: boolean
  hidden?: boolean
}

export interface CommunityReaction {
  id: string
  label: string
  baseCount: number
}

export interface AudioTrack {
  id: string
  title: string
  src: string
  durationLabel: string
  moodNote: string
}

export const BACKGROUND_PLAYLIST: readonly AudioTrack[] = [
  {
    id: 'a-little-dream-of-me',
    title: 'A Little Dream Of Me',
    src: '/audio/a-little-dream-of-me.m4a',
    durationLabel: '01:45',
    moodNote: 'Giai điệu nhỏ dịu dàng gói trọn một giấc mơ tuổi trẻ thật đẹp.',
  },
  {
    id: 'co-hen-voi-thanh-xuan',
    title: 'Có Hẹn Với Thanh Xuân',
    src: '/audio/co-hen-voi-thanh-xuan.m4a',
    durationLabel: '03:45',
    moodNote: 'Hẹn gặp lại nhau giữa nắng sớm giảng đường trong ngày trưởng thành.',
  },
  {
    id: 'loi-hua-nam-18',
    title: 'Lời Hứa Năm 18',
    src: '/audio/loi-hua-nam-18.m4a',
    durationLabel: '03:04',
    moodNote: 'Từ lời hứa ngày đầu nhập học đến khoảnh khắc chạm tay vào tấm bằng.',
  },
  {
    id: 'mot-thoi',
    title: 'Một Thời',
    src: '/audio/mot-thoi.m4a',
    durationLabel: '04:14',
    moodNote: 'Cảm ơn vì đã cùng nhau đi qua một thời sinh viên rực rỡ không quên.',
  },
  {
    id: 'phao-hoa',
    title: 'Pháo Hoa',
    src: '/audio/phao-hoa.m4a',
    durationLabel: '02:53',
    moodNote: 'Chúc chương mới của tuổi 22 luôn bừng sáng rực rỡ như pháo hoa.',
  },
  {
    id: 'thanh-xuan',
    title: 'Thanh Xuân',
    src: '/audio/thanh-xuan.m4a',
    durationLabel: '03:05',
    moodNote: 'Bốn năm không quá dài, nhưng đủ để giữ mãi làm ký ức đẹp nhất.',
  },
  {
    id: 'vi-sao',
    title: 'Vì Sao',
    src: '/audio/vi-sao.m4a',
    durationLabel: '04:48',
    moodNote: 'Giữa muôn ngàn vì sao, thật may vì có bạn đến chung vui ngày hôm nay.',
  },
] as const

export const INVITATION_INFO = {
  topLineLeft: 'YOU ARE',
  topLineCenter: 'INVITED TO',
  topLineRight: 'MY GRADUATION',
  scriptTitle: 'Graduation',
  vietnameseTitle: 'Lễ Tốt Nghiệp',
  graduateName: '[Tên của bạn]',
  degreeLine: 'Cử nhân · Khóa 2022 – 2026',
  university: 'Đại học Quốc Gia TP.HCM',
  dateDots: '15 . 08 . 2027',
  dateDisplay: 'Chủ Nhật, 15.08.2027',
  timeDisplay: '08:30 — 13:00',
  defaultGuestName: 'Bạn thân mến',
  introQuote:
    'Bốn năm thanh xuân gói gọn trong một buổi sáng thật đẹp — sự hiện diện của bạn sẽ làm khoảnh khắc trưởng thành này thêm trọn vẹn.',
  introCoverImage: '/assets/pbv/intro-cover.jpg',
  heroImage: '/assets/pbv/hero-campus.jpg',
  spreadLeftImage: '/assets/pbv/spread-left.jpg',
  spreadRightImage: '/assets/pbv/lookbook-3-hall-joy.jpg',
  closingImage: '/assets/pbv/closing-hub.jpg',
  audioSrc: BACKGROUND_PLAYLIST[0].src,
  audioTitle: BACKGROUND_PLAYLIST[0].title,
} as const

export interface LookbookPhoto {
  id: string
  src: string
  alt: string
  caption: string
}

export const LOOKBOOK_GALLERY: LookbookPhoto[] = [
  {
    id: 'lookbook-1',
    src: '/assets/pbv/lookbook-1-hub.jpg',
    alt: 'Tân cử nhân bên biểu tượng I love HUB dưới nắng sân trường',
    caption: 'Bốn năm thanh xuân rực rỡ dưới mái trường HUB',
  },
  {
    id: 'lookbook-2',
    src: '/assets/pbv/lookbook-2-gown.jpg',
    alt: 'Tân cử nhân khoác áo lễ phục ôm bó hoa trước cổng Thủ Đức Campus',
    caption: 'Khoác lên màu áo lễ phục cho ngày trưởng thành',
  },
  {
    id: 'lookbook-4',
    src: '/assets/pbv/lookbook-4-hall-pensive.jpg',
    alt: 'Khoảnh khắc lắng đọng bên dải sash đỏ trong hội trường gỗ ấm',
    caption: 'Một phút lắng lại trước khi khép chương sinh viên',
  },
  {
    id: 'lookbook-5',
    src: '/assets/pbv/lookbook-5-hall-bouquet.jpg',
    alt: 'Tân cử nhân ôm bó hoa bên dải sash đỏ trong hội trường',
    caption: 'Gói gọn hương sắc của một hành trình thật đẹp',
  },
  {
    id: 'lookbook-3',
    src: '/assets/pbv/spread-right.jpg',
    alt: 'Khoảnh khắc rạng rỡ cầm bằng cử nhân trên khuôn viên sân trường HUB',
    caption: 'Rạng rỡ cầm tấm bằng cử nhân giữa nắng sân trường HUB',
  },
]

export const MILESTONE_HIGHLIGHTS = [
  { value: '1.460', label: 'Ngày trưởng thành' },
  { value: '300+', label: 'Đêm miệt mài' },
  { value: '01', label: 'Cột mốc thanh xuân' },
] as const

export const FILM_FRAMES: FilmFrame[] = [
  {
    id: 'film-1',
    frameCode: '01A',
    src: '/assets/story/01-hsv-ca-nhan.jpg',
    alt: 'Phát biểu chỉ đạo của Thường trực Hội Sinh Viên trường Đại học Ngân hàng TP.HCM',
    caption: 'Dấu ấn Hội Sinh Viên — những khoảnh khắc trưởng thành trên bục phát biểu',
  },
  {
    id: 'film-2',
    frameCode: '02A',
    src: '/assets/story/02-ban-phong-trao-hsv.jpg',
    alt: 'Tập thể Ban Phong trào Hội Sinh Viên',
    caption: 'Ban Phong trào HSV — nơi lưu giữ trọn vẹn nhiệt huyết tuổi trẻ',
  },
  {
    id: 'film-3',
    frameCode: '03A',
    src: '/assets/story/03-ban-tchc-doi-ctxh.jpg',
    alt: 'Tập thể Ban Tổ chức Hành chính - Đội Công tác Xã hội',
    caption: 'Ban TCHC – Đội CTXH — sắc xanh của những ngày sẻ chia thật đẹp',
  },
  {
    id: 'film-4',
    frameCode: '04A',
    src: '/assets/story/04-gia-dinh-vo-truy.jpg',
    alt: 'Gia đình Vô Truy tại Chung kết Sound of Soul 2025',
    caption: 'Gia đình Vô Truy — đồng hành cùng nhau qua những đêm sân khấu rực rỡ',
  },
  {
    id: 'film-5',
    frameCode: '05A',
    src: '/assets/story/05-lchsv-khoa-ngan-hang-1.jpg',
    alt: 'Liên chi Hội Sinh viên Khoa Ngân hàng tại chương trình BANG! BANG!',
    caption: 'LCHSV Khoa Ngân hàng — thanh xuân bùng nổ trong màu áo xanh lá',
  },
  {
    id: 'film-6',
    frameCode: '06A',
    src: '/assets/story/06-lchsv-khoa-ngan-hang-2.jpg',
    alt: 'Hoạt động thiện nguyện cùng Liên chi Hội Sinh viên Khoa Ngân hàng',
    caption: 'LCHSV Khoa Ngân hàng — mang nụ cười và yêu thương đến mọi hành trình',
  },
  {
    id: 'film-7',
    frameCode: '07A',
    src: '/assets/story/07-xtn-2024.jpg',
    alt: 'Chiến dịch Xuân Tình Nguyện 2024',
    caption: 'Xuân Tình Nguyện 2024 — mùa xuân rực rỡ sắc áo vàng bên đồng đội',
  },
  {
    id: 'film-8',
    frameCode: '08A',
    src: '/assets/story/08-tsmt-2024.jpg',
    alt: 'Chương trình Tiếp Sức Mùa Thi 2024 tại điểm thi THPT Linh Trung',
    caption: 'Tiếp Sức Mùa Thi 2024 — cùng nhau tiếp lửa tại điểm thi THPT Linh Trung',
  },
  {
    id: 'film-9',
    frameCode: '09A',
    src: '/assets/story/09-xtn-2025.jpg',
    alt: 'Chiến dịch Xuân Tình Nguyện 2025',
    caption: 'Xuân Tình Nguyện 2025 — thêm một mùa xuân đáng nhớ không thể quên',
  },
  {
    id: 'film-10',
    frameCode: '10A',
    src: '/assets/story/10-mua-he-xanh-2025.jpg',
    alt: 'Chiến dịch Mùa Hè Xanh 2025',
    caption: 'Mùa Hè Xanh 2025 — khép lại hành trình sinh viên bằng mùa hè rực rỡ nhất',
  },
]

export const EVENT_TICKET = {
  eyebrow: 'SAVE THE DATE',
  dateDisplay: 'Chủ Nhật, 15.08.2027',
  timeDisplay: '08:30 — 13:00',
  startIso: '2027-08-15T08:30:00+07:00',
  endIso: '2027-08-15T13:00:00+07:00',
  calendarMonthLabel: 'Tháng 08 · 2027',
  calendarYear: 2027,
  calendarMonthIndex: 7, // 0-indexed: 7 = August
  calendarHighlightDay: 15,
  venueName: 'Hội trường Trần Chí Đáo',
  venueAddress: 'Khu đô thị Đại học Quốc Gia TP.HCM, TP. Thủ Đức',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Dai+hoc+Quoc+Gia+TP+HCM',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Dai%20hoc%20Quoc%20Gia%20TP%20HCM&t=&z=14&ie=UTF8&iwloc=&output=embed',
  calendarTitle: 'Lễ Tốt Nghiệp — [Tên của bạn]',
  calendarDescription:
    'Trân trọng kính mời bạn đến chung vui trong Lễ Tốt Nghiệp tại Hội trường Trần Chí Đáo, Đại học Quốc Gia TP.HCM.',
  calendarFilename: 'le-tot-nghiep-2027.ics',
  timeline: [
    {
      time: '08:30',
      title: 'Lễ trao bằng chính thức',
      description: 'Đón khách & nghi thức trao bằng tại hội trường lớn',
      session: 'morning',
    },
    {
      time: '10:00',
      title: 'Chụp ảnh kỷ niệm buổi sáng',
      description: 'Lưu giữ khoảnh khắc cùng gia đình và bạn bè tại sảnh chính',
      session: 'morning',
    },
    {
      time: '11:30',
      title: 'Bữa trưa thân mật',
      description: 'Cùng nâng ly chúc mừng khép lại chặng đường bốn năm',
      session: 'morning',
    },
    {
      time: '13:30',
      title: 'Đón khách & gặp gỡ buổi chiều',
      description: 'Check-in, trò chuyện và chụp ảnh tại khuôn viên HUB Thủ Đức',
      session: 'afternoon',
    },
    {
      time: '15:00',
      title: 'Chụp ảnh kỷ niệm & lưu bút',
      description: 'Tặng hoa, ký lưu bút và chụp ảnh cùng bạn bè dưới nắng chiều',
      session: 'afternoon',
    },
  ] satisfies TimelineItem[],
  dresscodeHeading: 'Gợi ý trang phục',
  dresscodeNote:
    'Ưu tiên gam sáng hoặc trung tính tối giản để cả nhóm lên hình thật hài hòa.',
  dresscodeSwatches: [
    {
      name: 'Trắng ngà',
      hex: '#F6F4EF',
      tip: 'Nhẹ nhàng, sáng khuôn mặt dưới nắng sớm khuôn viên trường.',
    },
    {
      name: 'Be Champagne',
      hex: '#DCCBB4',
      tip: 'Tinh tế, hiện đại và cực ăn ý với phong cách ảnh tạp chí.',
    },
    {
      name: 'Đen tối giản',
      hex: '#1E1F23',
      tip: 'Sang trọng, sắc nét và đồng điệu hoàn hảo bên áo lễ phục.',
    },
  ] satisfies DresscodeSwatch[],
} as const

export const BEFORE_AFTER_MEMORY = {
  beforeSrc: '/assets/freshman-2022.jpg',
  beforeAlt: 'Khoảnh khắc sinh viên năm nhất 2022 đầy bỡ ngỡ bước vào giảng đường',
  beforeLabel: '2022 · NĂM NHẤT',
  afterSrc: '/assets/gallery-2.jpg',
  afterAlt: 'Ngày khoác áo lễ phục tốt nghiệp 2026 dưới nắng sân trường',
  afterLabel: '2026 · TỐT NGHIỆP',
  caption: 'Vẫn khung sân trường ấy, chỉ khác là tụi mình đã trưởng thành hơn rất nhiều.',
} as const

export const GUEST_ROLE_TAGS: string[] = [
  'Cạ cứng chạy deadline',
  'Bạn cùng lớp / khoa',
  'Gia đình thân yêu',
  'Hội anh em thân thiết',
  'Tiền bối / Hậu bối',
  'Fan cứng từ năm nhất',
]

export const COMMUNITY_REACTIONS: CommunityReaction[] = [
  { id: 'proud', label: 'Tự hào quá!', baseCount: 24 },
  { id: 'photos', label: 'Hẹn chụp 100 tấm', baseCount: 19 },
  { id: 'clap', label: 'Vỗ tay to nhất', baseCount: 16 },
  { id: 'celebrate', label: 'Đi rửa bằng thôi!', baseCount: 21 },
]

export const DEFAULT_GUESTBOOK_WISHES: GuestbookWish[] = [
  {
    id: 'wish-seed-1',
    author: 'Hải Đăng',
    roleTag: 'Cạ cứng chạy deadline',
    message:
      'Chúc mừng bạn mình khép lại 4 năm thật rực rỡ! Hôm đó qua sớm giữ góc chụp vài tấm để đời nha.',
    createdAt: '2027-08-01T09:00:00+07:00',
  },
  {
    id: 'wish-seed-2',
    author: 'Thảo My',
    roleTag: 'Bạn cùng lớp / khoa',
    message:
      'Chặng đường mới thật vững vàng và tỏa sáng nhé tân cử nhân. Hẹn gặp nhau sáng hôm ấy!',
    createdAt: '2027-08-02T14:20:00+07:00',
  },
  {
    id: 'wish-seed-3',
    author: 'Tuấn Kiệt',
    roleTag: 'Hội anh em thân thiết',
    message:
      'Cảm ơn vì đã đồng hành qua bao mùa đồ án. Chắc chắn có mặt vỗ tay to nhất hội trường!',
    createdAt: '2027-08-03T18:45:00+07:00',
  },
]

export const CLOSING_SECTION = {
  scriptWord: 'Thank you',
  message:
    'Cảm ơn bạn đã luôn là một phần thật đẹp trong thanh xuân. Hẹn gặp bạn vào buổi sáng đáng nhớ ấy.',
} as const

export const WISH_SUGGESTIONS: string[] = [
  'Chúc mừng bạn tốt nghiệp thật rực rỡ! Chúc hành trình phía trước luôn hanh thông và đầy ắp niềm vui nhé.',
  'Cuối cùng cũng khép lại 4 năm chạy deadline rồi. Hôm đó mình sẽ tới sớm chụp cùng bạn thật nhiều ảnh đẹp!',
  'Chúc tân cử nhân bước sang trang mới thật vững vàng, tự tin và luôn giữ được ngọn lửa nhiệt huyết như hôm nay.',
  'Bốn năm thanh xuân thật đáng tự hào. Chúc mừng ngày tốt nghiệp của bạn, hẹn gặp nhau sáng hôm ấy nhé!',
  'Mừng bạn chính thức tốt nghiệp! Chúc công việc và mọi dự định sắp tới của bạn đều thuận lợi và tỏa sáng.',
  'Cảm ơn vì những kỷ niệm đại học tuyệt vời. Chúc bạn một ngày lễ thật trọn vẹn bên gia đình và bạn bè!',
]

export function getRawGuestNameFromUrl(): string {
  return getInviteContextFromUrl().guestName
}

export function getGuestNameFromUrl(): string {
  const raw = getRawGuestNameFromUrl()
  return raw ? raw : INVITATION_INFO.defaultGuestName
}
