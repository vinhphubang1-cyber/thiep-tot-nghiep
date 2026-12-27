import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bike,
  Camera,
  Expand,
  GraduationCap,
  MapPin,
  Navigation,
  X,
} from 'lucide-react'

type LandmarkCategory = 'ceremony' | 'parking' | 'checkin' | 'campus'
type QuickMode = 'ceremony' | 'parking' | 'checkin'

interface HubLandmark {
  id: string
  name: string
  category: LandmarkCategory
  badge: string
  tip: string
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

const HUB_LANDMARKS: Record<string, HubLandmark> = {
  'hoi-truong': {
    id: 'hoi-truong',
    name: 'Hội Trường Lớn',
    category: 'ceremony',
    badge: 'ĐIỂM CHÍNH · LỄ TỐT NGHIỆP',
    tip: 'Đi bộ từ Cổng Chính rẽ trái khoảng 50m. Nếu đi xe máy, vui lòng vào Cổng 17 (sát cạnh Hội Trường) hoặc Cổng 16 để gửi xe rồi đi bộ qua nhé.',
  },
  'cong-chinh': {
    id: 'cong-chinh',
    name: 'Cổng Chính · 56 Hoàng Diệu 2',
    category: 'campus',
    badge: 'LỐI ĐI BỘ · ĐÓN XE CÔNG NGHỆ',
    tip: 'Thuận tiện đi bộ hoặc xuống Grab/taxi vào thẳng Hội Trường. Lưu ý: nếu đi xe máy, bạn nhớ di chuyển qua Cổng 16 hoặc Cổng 17 mới có bãi gửi xe máy nhé.',
  },
  'nha-hieu-bo': {
    id: 'nha-hieu-bo',
    name: 'Nhà Hiệu Bộ & Cụm I ❤️ HUB',
    category: 'checkin',
    badge: 'GÓC CHECK-IN ĐẸP',
    tip: 'Nằm ngay sau Cổng Chính với cột biểu tượng HUB Thủ Đức và khuôn viên xanh chụp kỷ yếu cực sáng.',
  },
  'nha-xe-17': {
    id: 'nha-xe-17',
    name: 'Nhà xe máy Cổng 17 (Gần Hội Trường nhất)',
    category: 'parking',
    badge: 'GỬI XE MÁY · KHUYÊN DÙNG',
    tip: 'Đi xe máy vào từ Cổng 17 để gửi xe ngay tại đây — đi bộ chưa tới 2 phút là sang ngay sảnh Hội Trường.',
  },
  'nha-xe-16': {
    id: 'nha-xe-16',
    name: 'Nhà xe máy Cổng 16 (Khu Giảng đường B)',
    category: 'parking',
    badge: 'GỬI XE MÁY · CỔNG 16',
    tip: 'Bãi giữ xe máy rộng rãi ngay lối vào Cổng 16, sau đó đi thẳng đường ngang qua trục chính là tới Hội Trường.',
  },
  'nha-xe-15': {
    id: 'nha-xe-15',
    name: 'Nhà xe Cổng 15 (Khu Hồ bơi)',
    category: 'parking',
    badge: 'BÃI GỬI XE PHÍA BẮC',
    tip: 'Gần Nhà thi đấu và Hồ bơi. Nếu đi xe máy đến dự lễ, bạn ưu tiên gửi tại Cổng 17 hoặc Cổng 16 sẽ gần Hội Trường hơn nhiều nhé.',
  },
  'giang-duong-a': {
    id: 'giang-duong-a',
    name: 'Giảng đường A',
    category: 'campus',
    badge: 'KHU GIẢNG ĐƯỜNG',
    tip: 'Nằm bên phải trục đường chính, ngay nhánh rẽ đầu tiên từ Cổng Chính vào.',
  },
  'ctsv': {
    id: 'ctsv',
    name: 'TT QLSV & QHDN',
    category: 'campus',
    badge: 'PHÒNG CÔNG TÁC SINH VIÊN',
    tip: 'Nằm ngay cạnh Giảng đường A, đối diện khu Hội Trường qua trục đường chính.',
  },
  'giang-duong-b': {
    id: 'giang-duong-b',
    name: 'Giảng đường B',
    category: 'campus',
    badge: 'KHU GIẢNG ĐƯỜNG',
    tip: 'Nằm sát Cổng 16 và bãi gửi xe phía Đông của trường.',
  },
  'can-tin': {
    id: 'can-tin',
    name: 'Căn tin HUB',
    category: 'campus',
    badge: 'ĂN UỐNG · NGHỈ NGƠI',
    tip: 'Ngay phía sau khu Hội Trường, tiện mua nước mát hoặc nghỉ chân trong giờ giải lao.',
  },
  'hon-non-bo': {
    id: 'hon-non-bo',
    name: 'Hòn non bộ & Vườn hoa',
    category: 'checkin',
    badge: 'GÓC CHECK-IN ĐẸP',
    tip: 'Tiểu cảnh mát mẻ nằm giữa Căn tin và trục chính — rất hợp chụp ảnh nhóm bạn.',
  },
  'moonlight': {
    id: 'moonlight',
    name: 'Moonlight Coffee',
    category: 'checkin',
    badge: 'CÀ PHÊ · CHỜ BẠN',
    tip: 'Quán cà phê ngay trong khuôn viên trường, lý tưởng ngồi chờ nhau trước giờ làm lễ.',
  },
  'thu-vien': {
    id: 'thu-vien',
    name: 'Thư viện HUB',
    category: 'checkin',
    badge: 'GÓC CHECK-IN ĐẸP',
    tip: 'Tòa nhà thư viện hiện đại tràn ánh sáng, biểu tượng gắn bó suốt 4 năm sinh viên.',
  },
  'giang-duong-c': {
    id: 'giang-duong-c',
    name: 'Giảng đường C',
    category: 'campus',
    badge: 'KHU GIẢNG ĐƯỜNG',
    tip: 'Nằm cạnh Thư viện trên trục giữa khuôn viên HUB Thủ Đức.',
  },
  'ktx-k': {
    id: 'ktx-k',
    name: 'KTX Khu K',
    category: 'campus',
    badge: 'KÝ TÚC XÁ',
    tip: 'Khu ký túc xá phía Đông, gần Moonlight Coffee và Cổng 16.',
  },
  'ktx-ab': {
    id: 'ktx-ab',
    name: 'KTX Khu A & B (9 tầng)',
    category: 'campus',
    badge: 'KÝ TÚC XÁ',
    tip: 'Khu ký túc xá cao tầng nằm giữa Thư viện và khu Hồ bơi – Sân bóng đá.',
  },
  'khu-the-thao': {
    id: 'khu-the-thao',
    name: 'Khu phức hợp thể thao',
    category: 'campus',
    badge: 'THỂ THAO',
    tip: 'Tổ hợp sân bóng rổ, tennis và pickleball ở góc Đông Bắc khuôn viên.',
  },
  'ho-boi': {
    id: 'ho-boi',
    name: 'Hồ bơi HUB',
    category: 'campus',
    badge: 'THỂ THAO',
    tip: 'Hồ bơi có mái che gần Cổng 15 và Nhà thi đấu đa năng.',
  },
  'san-bong': {
    id: 'san-bong',
    name: 'Sân bóng đá',
    category: 'campus',
    badge: 'THỂ THAO',
    tip: 'Sân vận động lớn nằm ở phía Bắc trục đường chính.',
  },
  'nha-thi-dau': {
    id: 'nha-thi-dau',
    name: 'Nhà thi đấu đa năng',
    category: 'campus',
    badge: 'THỂ THAO',
    tip: 'Nằm ở góc Tây Bắc khuôn viên, ngay lối vào Cổng 15.',
  },
}

const PARKING_IDS = new Set(['nha-xe-17', 'nha-xe-16', 'nha-xe-15'])
const CHECKIN_IDS = new Set([
  'nha-hieu-bo',
  'hon-non-bo',
  'thu-vien',
  'moonlight',
])

interface MapSvgProps {
  selectedId: string
  quickMode: QuickMode
  onSelect: (id: string) => void
}

function HubArchitecturalSvg({
  selectedId,
  quickMode,
  onSelect,
}: MapSvgProps) {
  const uid = useId().replace(/:/g, '')
  const gridId = `hub-grid-${uid}`
  const shadowId = `hub-shadow-${uid}`
  const heroGlowId = `hub-glow-${uid}`

  const isHighlighted = (id: string) => {
    if (selectedId === id) return true
    if (quickMode === 'parking' && PARKING_IDS.has(id)) return true
    if (quickMode === 'checkin' && CHECKIN_IDS.has(id)) return true
    return false
  }

  const buildingFill = (id: string) => {
    if (id === 'hoi-truong') return '#8C3B3A'
    if (selectedId === id) return '#1A1B1E'
    if (quickMode === 'checkin' && CHECKIN_IDS.has(id)) return '#F4EADA'
    if (id === 'nha-hieu-bo') return '#F7F1E7'
    return '#FFFFFF'
  }

  const buildingStroke = (id: string) => {
    if (id === 'hoi-truong') return '#6E2B2A'
    if (selectedId === id) return '#B89768'
    if (quickMode === 'checkin' && CHECKIN_IDS.has(id)) return '#B89768'
    if (id === 'nha-hieu-bo') return '#CBB089'
    return '#D9CFC0'
  }

  const buildingText = (id: string) => {
    if (id === 'hoi-truong' || selectedId === id) return '#FFFFFF'
    return '#1E1F23'
  }

  const parkingFill = (id: string) => {
    if (selectedId === id) return '#1A1B1E'
    if (quickMode === 'parking') return '#B89768'
    return '#EDE5D7'
  }

  const parkingText = (id: string) => {
    if (selectedId === id || quickMode === 'parking') return '#FFFFFF'
    return '#5E4B32'
  }

  return (
    <svg
      viewBox="0 0 380 468"
      role="img"
      aria-label="Sơ đồ khuôn viên Trường Đại học Ngân hàng TP.HCM cơ sở Thủ Đức"
      className="block h-auto w-full select-none"
    >
      <defs>
        <pattern
          id={gridId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="#EAE3D7"
            strokeWidth="0.55"
          />
        </pattern>
        <filter id={shadowId} x="-12%" y="-12%" width="124%" height="128%">
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2.2"
            floodColor="#1A1B1E"
            floodOpacity="0.09"
          />
        </filter>
        <filter id={heroGlowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="4"
            floodColor="#8C3B3A"
            floodOpacity="0.28"
          />
        </filter>
      </defs>

      {/* Subtle architectural parchment backdrop */}
      <rect width="380" height="468" fill="#F8F6F3" />
      <rect width="380" height="468" fill={`url(#${gridId})`} opacity="0.7" />

      {/* Outer Campus Enclosure */}
      <rect
        x="14"
        y="28"
        width="352"
        height="404"
        rx="22"
        fill="#F3EFE8"
        stroke="#DDD3C2"
        strokeWidth="1.4"
      />

      {/* Soft Architectural Green Lawn / Park Zones */}
      {/* Bottom-left garden grove (below Cổng 17, left of Nhà Hiệu Bộ) */}
      <rect
        x="24"
        y="356"
        width="74"
        height="64"
        rx="12"
        fill="#E1E8DE"
        opacity="0.88"
      />
      {/* Mid-left grove below Nhà thi đấu */}
      <ellipse cx="48" cy="182" rx="22" ry="30" fill="#E1E8DE" opacity="0.8" />
      {/* Top-right campus garden */}
      <rect
        x="216"
        y="38"
        width="138"
        height="152"
        rx="12"
        fill="#E6ECE3"
        opacity="0.72"
      />
      {/* Mid-right park below Moonlight Coffee */}
      <rect
        x="215"
        y="264"
        width="53"
        height="28"
        rx="7"
        fill="#E1E8DE"
        opacity="0.9"
      />
      {/* Mid-right garden below KTX Khu K */}
      <rect
        x="292"
        y="258"
        width="64"
        height="34"
        rx="9"
        fill="#E1E8DE"
        opacity="0.85"
      />
      {/* Bottom-right corner garden */}
      <path
        d="M 284 420 L 352 420 Q 358 420 358 412 L 358 394 L 296 394 Z"
        fill="#E1E8DE"
        opacity="0.75"
      />

      {/* Minimalist Architectural Tree Canopies */}
      {[
        { cx: 46, cy: 170, r: 9 },
        { cx: 55, cy: 184, r: 7 },
        { cx: 42, cy: 194, r: 6 },
        { cx: 48, cy: 378, r: 10 },
        { cx: 68, cy: 374, r: 8 },
        { cx: 60, cy: 396, r: 11 },
        { cx: 78, cy: 402, r: 7.5 },
        { cx: 242, cy: 56, r: 7 },
        { cx: 256, cy: 58, r: 6 },
        { cx: 332, cy: 56, r: 9 },
        { cx: 342, cy: 66, r: 6.5 },
        { cx: 314, cy: 274, r: 8.5 },
        { cx: 330, cy: 276, r: 7 },
        { cx: 234, cy: 278, r: 6.5 },
        { cx: 249, cy: 278, r: 7.5 },
      ].map((t, idx) => (
        <g key={`tree-${idx}`} opacity="0.85">
          <circle cx={t.cx} cy={t.cy} r={t.r} fill="#C6D4C2" />
          <circle cx={t.cx - 1.5} cy={t.cy - 1.5} r={t.r * 0.48} fill="#D7E2D4" />
        </g>
      ))}

      {/* ROAD CASING (Hairline champagne/stone border underneath white avenues) */}
      <g
        fill="none"
        stroke="#D8CEBE"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Main vertical spine */}
        <path d="M 204 28 L 204 432" strokeWidth="14" />
        {/* Diagonal east fork + East avenue */}
        <path d="M 204 422 L 278 392 L 278 200" strokeWidth="12" />
        {/* West slanted avenue (Cổng 17 -> Cổng 15) */}
        <path d="M 14 342 L 50 330 L 86 92 L 86 28" strokeWidth="12" />
        {/* Horizontal avenues */}
        <path d="M 86 92 L 204 92" strokeWidth="10.5" />
        <path d="M 78 148 L 204 148" strokeWidth="10.5" />
        <path d="M 204 200 L 366 200" strokeWidth="10.5" />
        <path d="M 62 248 L 204 248" strokeWidth="10.5" />
        <path d="M 54 304 L 366 304" strokeWidth="11.5" />
      </g>

      {/* ROAD SURFACE (Crisp Pure White) */}
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M 204 28 L 204 432" strokeWidth="11.6" />
        <path d="M 204 422 L 278 392 L 278 200" strokeWidth="9.8" />
        <path d="M 14 342 L 50 330 L 86 92 L 86 28" strokeWidth="9.8" />
        <path d="M 86 92 L 204 92" strokeWidth="8.4" />
        <path d="M 78 148 L 204 148" strokeWidth="8.4" />
        <path d="M 204 200 L 366 200" strokeWidth="8.4" />
        <path d="M 62 248 L 204 248" strokeWidth="8.4" />
        <path d="M 54 304 L 366 304" strokeWidth="9.4" />
      </g>

      {/* Subtle Architectural Centerlines */}
      <g
        fill="none"
        stroke="#E4DAC9"
        strokeWidth="0.9"
        strokeDasharray="3.5 4.5"
        strokeLinecap="round"
      >
        <path d="M 204 36 L 204 424" />
        <path d="M 210 419 L 278 392 L 278 206" />
        <path d="M 22 339 L 50 330 L 86 92 L 86 36" />
        <path d="M 62 304 L 358 304" />
        <path d="M 212 200 L 358 200" />
      </g>

      {/* ANIMATED GUIDED WALKING ROUTE: Cổng Chính -> Hội Trường Lớn */}
      <g pointerEvents="none">
        <path
          d="M 204 428 L 204 344 Q 204 338 197 338 L 190 338"
          fill="none"
          stroke="#8C3B3A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.14"
        />
        <path
          d="M 204 428 L 204 344 Q 204 338 197 338 L 190 338"
          fill="none"
          stroke="#8C3B3A"
          strokeWidth="2.1"
          strokeDasharray="4.5 4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-map-route"
        />
        {/* Tiny arrow pointing directly into Hội Trường */}
        <path
          d="M 194 334.5 L 188.5 338 L 194 341.5"
          fill="none"
          stroke="#8C3B3A"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* ================= BUILDINGS & ZONES (INTERACTIVE) ================= */}

      {/* 1. Nhà thi đấu đa năng (Top-Left) */}
      <g
        onClick={() => onSelect('nha-thi-dau')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('nha-thi-dau')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="22"
          y="74"
          width="52"
          height="42"
          rx="6"
          fill={buildingFill('nha-thi-dau')}
          stroke={buildingStroke('nha-thi-dau')}
          strokeWidth="1.2"
        />
        <text
          x="48"
          y="92"
          textAnchor="middle"
          fontSize="7.4"
          fontWeight="600"
          fill={buildingText('nha-thi-dau')}
        >
          NHÀ THI
        </text>
        <text
          x="48"
          y="102"
          textAnchor="middle"
          fontSize="7.4"
          fontWeight="600"
          fill={buildingText('nha-thi-dau')}
        >
          ĐẤU
        </text>
      </g>

      {/* 2. Nhà xe Cổng 15 */}
      <g
        onClick={() => onSelect('nha-xe-15')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('nha-xe-15')}
      >
        <rect
          x="96"
          y="36"
          width="18"
          height="44"
          rx="5"
          fill={parkingFill('nha-xe-15')}
          stroke={isHighlighted('nha-xe-15') ? '#8C3B3A' : '#D5C7B2'}
          strokeWidth="1"
        />
        <text
          x="105"
          y="55"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fill={parkingText('nha-xe-15')}
        >
          P
        </text>
        <text
          x="105"
          y="67"
          textAnchor="middle"
          fontSize="5.5"
          fontWeight="600"
          fill={parkingText('nha-xe-15')}
        >
          XE
        </text>
      </g>

      {/* 3. Hồ bơi */}
      <g
        onClick={() => onSelect('ho-boi')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('ho-boi')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="119"
          y="40"
          width="36"
          height="38"
          rx="6"
          fill={selectedId === 'ho-boi' ? '#1A1B1E' : '#E2EDF0'}
          stroke={selectedId === 'ho-boi' ? '#B89768' : '#BDD1D8'}
          strokeWidth="1.1"
        />
        <path
          d="M 125 50 Q 131 47 137 50 T 149 50"
          fill="none"
          stroke={selectedId === 'ho-boi' ? '#E8D9BF' : '#96B5C0'}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <text
          x="137"
          y="66"
          textAnchor="middle"
          fontSize="6.8"
          fontWeight="600"
          fill={selectedId === 'ho-boi' ? '#FFFFFF' : '#2C4954'}
        >
          HỒ BƠI
        </text>
      </g>

      {/* 4. Sân bóng đá */}
      <g
        onClick={() => onSelect('san-bong')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('san-bong')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="160"
          y="40"
          width="35"
          height="38"
          rx="6"
          fill={selectedId === 'san-bong' ? '#1A1B1E' : '#DCE6D7'}
          stroke={selectedId === 'san-bong' ? '#B89768' : '#BACAB4'}
          strokeWidth="1.1"
        />
        <circle
          cx="177.5"
          cy="51"
          r="4.5"
          fill="none"
          stroke={selectedId === 'san-bong' ? '#E8D9BF' : '#FFFFFF'}
          strokeWidth="0.9"
          opacity="0.85"
        />
        <text
          x="177.5"
          y="64"
          textAnchor="middle"
          fontSize="6.4"
          fontWeight="600"
          fill={selectedId === 'san-bong' ? '#FFFFFF' : '#2E432C'}
        >
          SÂN
        </text>
        <text
          x="177.5"
          y="72"
          textAnchor="middle"
          fontSize="6.4"
          fontWeight="600"
          fill={selectedId === 'san-bong' ? '#FFFFFF' : '#2E432C'}
        >
          BÓNG ĐÁ
        </text>
      </g>

      {/* 5. Khu phức hợp thể thao (Top-Right) */}
      <g
        onClick={() => onSelect('khu-the-thao')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('khu-the-thao')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="230"
          y="86"
          width="110"
          height="84"
          rx="9"
          fill={buildingFill('khu-the-thao')}
          stroke={buildingStroke('khu-the-thao')}
          strokeWidth="1.2"
        />
        {/* Minimalist tennis / basketball court lines */}
        <rect
          x="240"
          y="96"
          width="40"
          height="24"
          rx="2.5"
          fill="none"
          stroke={selectedId === 'khu-the-thao' ? '#B89768' : '#E3DACB'}
          strokeWidth="0.9"
        />
        <line
          x1="260"
          y1="96"
          x2="260"
          y2="120"
          stroke={selectedId === 'khu-the-thao' ? '#B89768' : '#E3DACB'}
          strokeWidth="0.8"
        />
        <rect
          x="290"
          y="96"
          width="40"
          height="24"
          rx="2.5"
          fill="none"
          stroke={selectedId === 'khu-the-thao' ? '#B89768' : '#E3DACB'}
          strokeWidth="0.9"
        />
        <line
          x1="310"
          y1="96"
          x2="310"
          y2="120"
          stroke={selectedId === 'khu-the-thao' ? '#B89768' : '#E3DACB'}
          strokeWidth="0.8"
        />
        <text
          x="285"
          y="141"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          letterSpacing="0.04em"
          fill={buildingText('khu-the-thao')}
        >
          KHU PHỨC HỢP
        </text>
        <text
          x="285"
          y="152"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          letterSpacing="0.04em"
          fill={buildingText('khu-the-thao')}
        >
          THỂ THAO
        </text>
      </g>

      {/* 6. KTX Khu A&B */}
      <g
        onClick={() => onSelect('ktx-ab')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('ktx-ab')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="96"
          y="102"
          width="98"
          height="36"
          rx="6"
          fill={buildingFill('ktx-ab')}
          stroke={buildingStroke('ktx-ab')}
          strokeWidth="1.2"
        />
        <text
          x="145"
          y="123"
          textAnchor="middle"
          fontSize="7.8"
          fontWeight="600"
          fill={buildingText('ktx-ab')}
        >
          KTX KHU A &amp; B
        </text>
      </g>

      {/* 7. Thư viện */}
      <g
        onClick={() => onSelect('thu-vien')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('thu-vien')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="84"
          y="162"
          width="52"
          height="70"
          rx="6"
          fill={buildingFill('thu-vien')}
          stroke={buildingStroke('thu-vien')}
          strokeWidth="1.2"
        />
        <text
          x="110"
          y="196"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          fill={buildingText('thu-vien')}
        >
          THƯ
        </text>
        <text
          x="110"
          y="206"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          fill={buildingText('thu-vien')}
        >
          VIỆN
        </text>
      </g>

      {/* 8. Giảng đường C */}
      <g
        onClick={() => onSelect('giang-duong-c')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('giang-duong-c')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="142"
          y="162"
          width="52"
          height="70"
          rx="6"
          fill={buildingFill('giang-duong-c')}
          stroke={buildingStroke('giang-duong-c')}
          strokeWidth="1.2"
        />
        <text
          x="168"
          y="195"
          textAnchor="middle"
          fontSize="7.2"
          fontWeight="600"
          fill={buildingText('giang-duong-c')}
        >
          GIẢNG
        </text>
        <text
          x="168"
          y="205"
          textAnchor="middle"
          fontSize="7.2"
          fontWeight="600"
          fill={buildingText('giang-duong-c')}
        >
          ĐƯỜNG C
        </text>
      </g>

      {/* 9. Moonlight Coffee */}
      <g
        onClick={() => onSelect('moonlight')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('moonlight')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="215"
          y="212"
          width="53"
          height="46"
          rx="6"
          fill={buildingFill('moonlight')}
          stroke={buildingStroke('moonlight')}
          strokeWidth="1.2"
        />
        <text
          x="241.5"
          y="233"
          textAnchor="middle"
          fontSize="6.7"
          fontWeight="600"
          fill={buildingText('moonlight')}
        >
          MOONLIGHT
        </text>
        <text
          x="241.5"
          y="243"
          textAnchor="middle"
          fontSize="6.7"
          fontWeight="500"
          fill={selectedId === 'moonlight' ? '#E8D9BF' : '#8A7350'}
        >
          COFFEE
        </text>
      </g>

      {/* 10. KTX Khu K */}
      <g
        onClick={() => onSelect('ktx-k')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('ktx-k')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="290"
          y="212"
          width="66"
          height="40"
          rx="6"
          fill={buildingFill('ktx-k')}
          stroke={buildingStroke('ktx-k')}
          strokeWidth="1.2"
        />
        <text
          x="323"
          y="235"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          fill={buildingText('ktx-k')}
        >
          KTX KHU K
        </text>
      </g>

      {/* 11. Căn tin */}
      <g
        onClick={() => onSelect('can-tin')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('can-tin')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="74"
          y="258"
          width="54"
          height="36"
          rx="6"
          fill={buildingFill('can-tin')}
          stroke={buildingStroke('can-tin')}
          strokeWidth="1.2"
        />
        <text
          x="101"
          y="279"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="600"
          fill={buildingText('can-tin')}
        >
          CĂN TIN
        </text>
      </g>

      {/* 12. Hòn non bộ */}
      <g
        onClick={() => onSelect('hon-non-bo')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('hon-non-bo')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="134"
          y="258"
          width="60"
          height="36"
          rx="14"
          fill={
            selectedId === 'hon-non-bo'
              ? '#1A1B1E'
              : quickMode === 'checkin'
                ? '#F4EADA'
                : '#E6EFEA'
          }
          stroke={
            selectedId === 'hon-non-bo' || quickMode === 'checkin'
              ? '#B89768'
              : '#C3D3CA'
          }
          strokeWidth="1.15"
        />
        <text
          x="164"
          y="274"
          textAnchor="middle"
          fontSize="6.9"
          fontWeight="600"
          fill={selectedId === 'hon-non-bo' ? '#FFFFFF' : '#2B443B'}
        >
          HÒN
        </text>
        <text
          x="164"
          y="284"
          textAnchor="middle"
          fontSize="6.9"
          fontWeight="600"
          fill={selectedId === 'hon-non-bo' ? '#FFFFFF' : '#2B443B'}
        >
          NON BỘ
        </text>
      </g>

      {/* 13. Nhà xe Cổng 17 (Near Hội Trường) */}
      <g
        onClick={() => onSelect('nha-xe-17')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('nha-xe-17')}
      >
        <rect
          x="19"
          y="264"
          width="26"
          height="46"
          rx="6"
          fill={parkingFill('nha-xe-17')}
          stroke={isHighlighted('nha-xe-17') ? '#8C3B3A' : '#D5C7B2'}
          strokeWidth="1.1"
        />
        <text
          x="32"
          y="283"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill={parkingText('nha-xe-17')}
        >
          P
        </text>
        <text
          x="32"
          y="295"
          textAnchor="middle"
          fontSize="5.6"
          fontWeight="600"
          fill={parkingText('nha-xe-17')}
        >
          NHÀ XE
        </text>
      </g>

      {/* 14. HERO LANDMARK: HỘI TRƯỜNG LỚN */}
      <g
        onClick={() => onSelect('hoi-truong')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('hoi-truong')}
      >
        {/* Soft breathing celebration halo behind Hội Trường */}
        <rect
          x="104"
          y="314"
          width="86"
          height="50"
          rx="10"
          fill="#8C3B3A"
          opacity="0.14"
        />
        <rect
          x="108"
          y="318"
          width="78"
          height="42"
          rx="7.5"
          fill={buildingFill('hoi-truong')}
          stroke={selectedId === 'hoi-truong' ? '#E8D9BF' : '#6E2B2A'}
          strokeWidth={selectedId === 'hoi-truong' ? '1.8' : '1.2'}
          filter={`url(#${heroGlowId})`}
        />
        <text
          x="147"
          y="336"
          textAnchor="middle"
          fontSize="8.2"
          fontWeight="700"
          letterSpacing="0.06em"
          fill="#FFFFFF"
        >
          HỘI TRƯỜNG
        </text>
        <rect
          x="119"
          y="343"
          width="56"
          height="11.5"
          rx="5.75"
          fill="#F8F6F3"
          opacity="0.2"
        />
        <text
          x="147"
          y="351.2"
          textAnchor="middle"
          fontSize="5.8"
          fontWeight="600"
          letterSpacing="0.08em"
          fill="#F5E7CE"
        >
          ★ NƠI LÀM LỄ
        </text>
      </g>

      {/* 15. Nhà Hiệu Bộ & Biểu tượng HUB */}
      <g
        onClick={() => onSelect('nha-hieu-bo')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('nha-hieu-bo')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="110"
          y="376"
          width="76"
          height="42"
          rx="7"
          fill={buildingFill('nha-hieu-bo')}
          stroke={buildingStroke('nha-hieu-bo')}
          strokeWidth="1.25"
        />
        <text
          x="148"
          y="395"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="600"
          fill={buildingText('nha-hieu-bo')}
        >
          NHÀ HIỆU BỘ
        </text>
        <text
          x="148"
          y="406.5"
          textAnchor="middle"
          fontSize="6"
          fontWeight="500"
          fill={selectedId === 'nha-hieu-bo' ? '#E8D9BF' : '#8A7350'}
        >
          I ♥ HUB · Check-in
        </text>
      </g>

      {/* 16. TT QLSV & QHDN */}
      <g
        onClick={() => onSelect('ctsv')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('ctsv')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="215"
          y="313"
          width="54"
          height="30"
          rx="5.5"
          fill={buildingFill('ctsv')}
          stroke={buildingStroke('ctsv')}
          strokeWidth="1.15"
        />
        <text
          x="242"
          y="326"
          textAnchor="middle"
          fontSize="6.6"
          fontWeight="600"
          fill={buildingText('ctsv')}
        >
          TT QLSV
        </text>
        <text
          x="242"
          y="336"
          textAnchor="middle"
          fontSize="6.6"
          fontWeight="600"
          fill={buildingText('ctsv')}
        >
          &amp; QHDN
        </text>
      </g>

      {/* 17. Giảng đường A */}
      <g
        onClick={() => onSelect('giang-duong-a')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('giang-duong-a')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="215"
          y="349"
          width="54"
          height="30"
          rx="5.5"
          fill={buildingFill('giang-duong-a')}
          stroke={buildingStroke('giang-duong-a')}
          strokeWidth="1.15"
        />
        <text
          x="242"
          y="362"
          textAnchor="middle"
          fontSize="6.6"
          fontWeight="600"
          fill={buildingText('giang-duong-a')}
        >
          GIẢNG
        </text>
        <text
          x="242"
          y="372"
          textAnchor="middle"
          fontSize="6.6"
          fontWeight="600"
          fill={buildingText('giang-duong-a')}
        >
          ĐƯỜNG A
        </text>
      </g>

      {/* 18. Nhà xe Cổng 16 */}
      <g
        onClick={() => onSelect('nha-xe-16')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('nha-xe-16')}
      >
        <rect
          x="290"
          y="314"
          width="66"
          height="19"
          rx="5"
          fill={parkingFill('nha-xe-16')}
          stroke={isHighlighted('nha-xe-16') ? '#8C3B3A' : '#D5C7B2'}
          strokeWidth="1.05"
        />
        <text
          x="323"
          y="326"
          textAnchor="middle"
          fontSize="6.8"
          fontWeight="700"
          fill={parkingText('nha-xe-16')}
        >
          P · NHÀ XE
        </text>
      </g>

      {/* 19. Giảng đường B */}
      <g
        onClick={() => onSelect('giang-duong-b')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('giang-duong-b')}
        filter={`url(#${shadowId})`}
      >
        <rect
          x="290"
          y="340"
          width="66"
          height="44"
          rx="6"
          fill={buildingFill('giang-duong-b')}
          stroke={buildingStroke('giang-duong-b')}
          strokeWidth="1.2"
        />
        <text
          x="323"
          y="360"
          textAnchor="middle"
          fontSize="7.2"
          fontWeight="600"
          fill={buildingText('giang-duong-b')}
        >
          GIẢNG
        </text>
        <text
          x="323"
          y="370"
          textAnchor="middle"
          fontSize="7.2"
          fontWeight="600"
          fill={buildingText('giang-duong-b')}
        >
          ĐƯỜNG B
        </text>
      </g>

      {/* ================= PERIMETER GATES ================= */}

      {/* Cổng 15 (Top-Left) */}
      <g
        onClick={() => onSelect('nha-xe-15')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
      >
        <rect
          x="56"
          y="10"
          width="60"
          height="18"
          rx="9"
          fill="#FFFFFF"
          stroke="#D3C6B1"
          strokeWidth="1"
        />
        <text
          x="86"
          y="21.5"
          textAnchor="middle"
          fontSize="7"
          fontWeight="600"
          letterSpacing="0.06em"
          fill="#4A4C52"
        >
          CỔNG 15
        </text>
      </g>

      {/* Cổng 17 (Bottom-Left — Motorcycle Parking Entrance) */}
      <g
        onClick={() => onSelect('nha-xe-17')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
      >
        <rect
          x="4"
          y="332"
          width="48"
          height="18"
          rx="9"
          fill={
            selectedId === 'nha-xe-17'
              ? '#1A1B1E'
              : quickMode === 'parking'
                ? '#B89768'
                : '#FFFBF3'
          }
          stroke={
            selectedId === 'nha-xe-17' || quickMode === 'parking'
              ? '#8C3B3A'
              : '#C9AE84'
          }
          strokeWidth="1.15"
        />
        <text
          x="28"
          y="343.5"
          textAnchor="middle"
          fontSize="6.7"
          fontWeight="700"
          letterSpacing="0.05em"
          fill={
            selectedId === 'nha-xe-17' || quickMode === 'parking'
              ? '#FFFFFF'
              : '#5C482E'
          }
        >
          CỔNG 17
        </text>
      </g>

      {/* Cổng 16 (Lower-Right — Motorcycle Parking Entrance) */}
      <g
        onClick={() => onSelect('nha-xe-16')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
      >
        <rect
          x="326"
          y="295"
          width="50"
          height="18"
          rx="9"
          fill={
            selectedId === 'nha-xe-16'
              ? '#1A1B1E'
              : quickMode === 'parking'
                ? '#B89768'
                : '#FFFBF3'
          }
          stroke={
            selectedId === 'nha-xe-16' || quickMode === 'parking'
              ? '#8C3B3A'
              : '#C9AE84'
          }
          strokeWidth="1.15"
        />
        <text
          x="351"
          y="306.5"
          textAnchor="middle"
          fontSize="6.7"
          fontWeight="700"
          letterSpacing="0.05em"
          fill={
            selectedId === 'nha-xe-16' || quickMode === 'parking'
              ? '#FFFFFF'
              : '#5C482E'
          }
        >
          CỔNG 16
        </text>
      </g>

      {/* Cổng Chính — 56 Hoàng Diệu 2 (Bottom Center Anchor) */}
      <g
        onClick={() => onSelect('cong-chinh')}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect('cong-chinh')}
      >
        <rect
          x="140"
          y="424"
          width="128"
          height="32"
          rx="16"
          fill="#1A1B1E"
          stroke="#B89768"
          strokeWidth="1.2"
        />
        <text
          x="204"
          y="438"
          textAnchor="middle"
          fontSize="7.6"
          fontWeight="700"
          letterSpacing="0.12em"
          fill="#FFFFFF"
        >
          CỔNG CHÍNH
        </text>
        <text
          x="204"
          y="448.5"
          textAnchor="middle"
          fontSize="6"
          fontWeight="400"
          letterSpacing="0.04em"
          fill="#E8D9BF"
        >
          56 Hoàng Diệu 2
        </text>
      </g>

      {/* Minimalist Architectural North Compass (Top-Right corner) */}
      <g transform="translate(346, 16)" opacity="0.72" pointerEvents="none">
        <circle
          cx="0"
          cy="0"
          r="9"
          fill="#FFFFFF"
          stroke="#D9CFC0"
          strokeWidth="0.9"
        />
        <path d="M 0 -5.5 L 2 0.5 L 0 -0.8 L -2 0.5 Z" fill="#8C3B3A" />
        <text
          x="0"
          y="6.2"
          textAnchor="middle"
          fontSize="5"
          fontWeight="700"
          fill="#6E7076"
        >
          N
        </text>
      </g>
    </svg>
  )
}

export function HubCampusMap() {
  const [selectedId, setSelectedId] = useState<string>('hoi-truong')
  const [quickMode, setQuickMode] = useState<QuickMode>('ceremony')
  const [isZoomOpen, setIsZoomOpen] = useState(false)

  const selectedLandmark =
    HUB_LANDMARKS[selectedId] ?? HUB_LANDMARKS['hoi-truong']

  const handleSelectLandmark = (id: string) => {
    setSelectedId(id)
    if (id === 'hoi-truong') setQuickMode('ceremony')
    else if (PARKING_IDS.has(id)) setQuickMode('parking')
    else if (CHECKIN_IDS.has(id)) setQuickMode('checkin')
  }

  const handleSwitchQuickMode = (mode: QuickMode) => {
    setQuickMode(mode)
    if (mode === 'ceremony') setSelectedId('hoi-truong')
    else if (mode === 'parking') setSelectedId('nha-xe-17')
    else setSelectedId('nha-hieu-bo')
  }

  return (
    <div className="overflow-hidden rounded-[10px] border border-ink/10 bg-alabaster text-left shadow-[0_14px_30px_-16px_rgba(26,27,30,0.2)]">
      {/* Compact Editorial Map Header + 3 Quick Highlight Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/8 bg-canvas px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSwitchQuickMode('ceremony')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-all ${
              quickMode === 'ceremony'
                ? 'bg-accent-wine text-white shadow-xs'
                : 'bg-alabaster text-muted hover:text-ink'
            }`}
          >
            <GraduationCap className="h-3 w-3" strokeWidth={1.8} />
            <span>Hội trường</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchQuickMode('parking')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-all ${
              quickMode === 'parking'
                ? 'bg-champagne text-white shadow-xs'
                : 'bg-alabaster text-muted hover:text-ink'
            }`}
          >
            <Bike className="h-3 w-3" strokeWidth={1.8} />
            <span>Gửi xe máy</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchQuickMode('checkin')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-all ${
              quickMode === 'checkin'
                ? 'bg-obsidian text-champagne-soft shadow-xs'
                : 'bg-alabaster text-muted hover:text-ink'
            }`}
          >
            <Camera className="h-3 w-3" strokeWidth={1.8} />
            <span>Check-in</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          aria-label="Phóng to sơ đồ khuôn viên HUB"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-alabaster text-ink/75 transition-colors hover:border-champagne hover:text-ink"
        >
          <Expand className="h-3.5 w-3.5" strokeWidth={1.7} />
        </button>
      </div>

      {/* Crisp Interactive Architectural SVG Campus Map */}
      <div className="relative bg-alabaster px-1.5 pt-2 pb-1">
        <HubArchitecturalSvg
          selectedId={selectedId}
          quickMode={quickMode}
          onSelect={handleSelectLandmark}
        />
      </div>

      {/* Compact Legend Strip */}
      <div className="flex items-center justify-between border-t border-ink/6 bg-alabaster/90 px-3.5 py-1.5 text-[9.5px] text-muted">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-accent-wine" />
            <span>Hội trường</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-[2px] bg-champagne" />
            <span>Nhà xe máy</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-[1.5px] w-3.5 border-t-[1.5px] border-dashed border-accent-wine" />
            <span>Lối vào</span>
          </span>
        </div>
        <span className="font-light text-muted/80">Chạm điểm để xem</span>
      </div>

      {/* Interactive Landmark Detail Bar */}
      <div className="border-t border-ink/8 bg-canvas px-3.5 py-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLandmark.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_CINEMA }}
          >
            <div className="flex items-center gap-1.5">
              {selectedLandmark.category === 'ceremony' ? (
                <Navigation
                  className="h-3 w-3 shrink-0 text-accent-wine"
                  strokeWidth={2}
                />
              ) : (
                <MapPin
                  className="h-3 w-3 shrink-0 text-champagne"
                  strokeWidth={2}
                />
              )}
              <span
                className={`font-geo text-[9px] font-semibold tracking-[0.16em] uppercase ${
                  selectedLandmark.category === 'ceremony'
                    ? 'text-accent-wine'
                    : 'text-champagne'
                }`}
              >
                {selectedLandmark.badge}
              </span>
            </div>
            <p className="mt-0.5 text-[13px] font-medium text-ink">
              {selectedLandmark.name}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed font-light text-muted">
              {selectedLandmark.tip}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Always-Visible Motorcycle Parking Guidance Note (Gates 16 & 17) */}
      <div className="flex items-start gap-2.5 border-t border-champagne/25 bg-[#F7F1E7] px-3.5 py-2.5">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-champagne/18 text-champagne">
          <Bike className="h-3 w-3" strokeWidth={1.9} />
        </span>
        <p className="text-[11.5px] leading-relaxed font-light text-ink/85">
          <span className="font-medium text-ink">Lưu ý đi xe máy:</span> Bạn nhớ
          di chuyển qua{' '}
          <button
            type="button"
            onClick={() => handleSelectLandmark('nha-xe-16')}
            className="cursor-pointer font-semibold text-accent-wine underline decoration-accent-wine/40 underline-offset-2 hover:decoration-accent-wine"
          >
            Cổng 16
          </button>{' '}
          hoặc{' '}
          <button
            type="button"
            onClick={() => handleSelectLandmark('nha-xe-17')}
            className="cursor-pointer font-semibold text-accent-wine underline decoration-accent-wine/40 underline-offset-2 hover:decoration-accent-wine"
          >
            Cổng 17
          </button>{' '}
          mới có chỗ gửi xe máy nhé (Cổng Chính không nhận giữ xe máy).
        </p>
      </div>

      {/* Fullscreen Crisp Vector Map Modal */}
      <AnimatePresence>
        {isZoomOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Sơ đồ khuôn viên HUB phóng to"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setIsZoomOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.26, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] overflow-hidden rounded-[12px] border border-white/15 bg-alabaster shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ink/8 bg-canvas px-4 py-2.5">
                <div>
                  <p className="font-geo text-[9px] font-semibold tracking-[0.2em] text-champagne uppercase">
                    HUB THỦ ĐỨC CAMPUS
                  </p>
                  <p className="text-[12.5px] font-medium text-ink">
                    Sơ đồ khuôn viên · 56 Hoàng Diệu 2
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(false)}
                  aria-label="Đóng sơ đồ phóng to"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-alabaster text-ink hover:bg-obsidian hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              <div className="max-h-[62dvh] overflow-y-auto bg-alabaster p-2">
                <HubArchitecturalSvg
                  selectedId={selectedId}
                  quickMode={quickMode}
                  onSelect={handleSelectLandmark}
                />
              </div>

              <div className="border-t border-ink/8 bg-canvas px-4 py-2.5 text-left">
                <p className="font-geo text-[9px] font-semibold tracking-[0.16em] text-accent-wine uppercase">
                  {selectedLandmark.badge}
                </p>
                <p className="mt-0.5 text-[13px] font-medium text-ink">
                  {selectedLandmark.name}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed font-light text-muted">
                  {selectedLandmark.tip}
                </p>
              </div>

              <div className="flex items-start gap-2 border-t border-champagne/25 bg-[#F7F1E7] px-4 py-2 text-left">
                <Bike
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne"
                  strokeWidth={1.9}
                />
                <p className="text-[11px] leading-relaxed font-light text-ink/85">
                  <span className="font-medium text-ink">Đi xe máy:</span> Vui
                  lòng qua <strong className="font-semibold text-accent-wine">Cổng 16</strong> hoặc{' '}
                  <strong className="font-semibold text-accent-wine">Cổng 17</strong> để gửi xe nhé.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
