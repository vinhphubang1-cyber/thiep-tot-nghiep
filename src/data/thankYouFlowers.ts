export interface WatercolorFlower {
  id: string
  name: string
  meaning: string
  src: string
}

export const THANK_YOU_ASSETS = {
  meadowSky: '/assets/thankyou/meadow-sky.jpg',
  vaseCobalt: '/assets/thankyou/vase-cobalt.png',
  leafEucalyptus: '/assets/thankyou/leaf-eucalyptus.png',
  leafOlive: '/assets/thankyou/leaf-olive.png',
  envelopeSage: '/assets/thankyou/envelope-sage.png',
} as const

export const WATERCOLOR_FLOWERS: WatercolorFlower[] = [
  {
    id: 'sunflower',
    name: 'Hướng dương',
    meaning: 'Rực rỡ & ấm áp',
    src: '/assets/thankyou/flower-sunflower.png',
  },
  {
    id: 'blue-daisy',
    name: 'Cúc xanh',
    meaning: 'Bình yên & dịu dàng',
    src: '/assets/thankyou/flower-blue-daisy.png',
  },
  {
    id: 'peach-tulip',
    name: 'Tulip đào',
    meaning: 'Ngọt ngào & chân thành',
    src: '/assets/thankyou/flower-peach-tulip.png',
  },
  {
    id: 'aqua-orchid',
    name: 'Lan xanh ngọc',
    meaning: 'Thanh tao & may mắn',
    src: '/assets/thankyou/flower-aqua-orchid.png',
  },
  {
    id: 'red-rose',
    name: 'Hồng đỏ',
    meaning: 'Nhiệt huyết & trân quý',
    src: '/assets/thankyou/flower-red-rose.png',
  },
  {
    id: 'white-lily',
    name: 'Hoa ly trắng',
    meaning: 'Tinh khôi & bền lâu',
    src: '/assets/thankyou/flower-white-lily.png',
  },
  {
    id: 'yellow-chamomile',
    name: 'Cúc vàng',
    meaning: 'Niềm vui nhỏ mỗi ngày',
    src: '/assets/thankyou/flower-yellow-chamomile.png',
  },
  {
    id: 'lavender-hydrangea',
    name: 'Cẩm tú cầu',
    meaning: 'Lòng biết ơn sâu sắc',
    src: '/assets/thankyou/flower-lavender-hydrangea.png',
  },
]

export interface BouquetSlot {
  /** Center X in a 320x380 bouquet stage coordinate system */
  x: number
  /** Center Y in a 320x380 bouquet stage coordinate system */
  y: number
  /** Visual diameter of the blossom head in px */
  size: number
  /** Gentle botanical tilt in degrees */
  rotate: number
  /** SVG quadratic control point for organic curving stem into vase mouth (160, 232) */
  stemControlX: number
  stemControlY: number
  zIndex: number
}

/**
 * Curated 4-flower botanical arrangement slots inside a 320x380 coordinate stage
 * where the cobalt ceramic vase sits at center-bottom (mouth around x=160, y=232).
 */
export const BOUQUET_SLOTS: BouquetSlot[] = [
  {
    x: 112,
    y: 152,
    size: 88,
    rotate: -14,
    stemControlX: 126,
    stemControlY: 204,
    zIndex: 12,
  },
  {
    x: 156,
    y: 96,
    size: 94,
    rotate: 4,
    stemControlX: 158,
    stemControlY: 168,
    zIndex: 13,
  },
  {
    x: 208,
    y: 146,
    size: 88,
    rotate: 15,
    stemControlX: 192,
    stemControlY: 200,
    zIndex: 14,
  },
  {
    x: 158,
    y: 182,
    size: 82,
    rotate: -4,
    stemControlX: 160,
    stemControlY: 214,
    zIndex: 16,
  },
]

export const REQUIRED_FLOWER_COUNT = 4
