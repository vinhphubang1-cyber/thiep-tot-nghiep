import QRCode from 'qrcode'
import type { InvitationConfig } from '../lib/invitationConfig'

export type PhotoboothLayoutKey =
  | 'grid-2x2'
  | 'strip-4'
  | 'strip-3'
  | 'big-2'
  | 'grid-2x3'

export type PhotoboothFrameKey =
  | 'velvet-ribbon'
  | 'coquette-bouquet'
  | 'giay-khen'
  | 'spotify-2026'
  | 'cinema-caramel'
  | 'airmail-saigon'

export type FilmFilterKey = 'kodak' | 'peach' | 'studio' | 'bw'

export interface PhotoboothLayoutSpec {
  key: PhotoboothLayoutKey
  label: string
  sublabel: string
  cols: number
  rows: number
  count: number
  canvasW: number
  canvasH: number
  previewMaxWidth: number
}

export interface PhotoboothFrameSpec {
  key: PhotoboothFrameKey
  label: string
  tagline: string
  swatchBg: string
  swatchAccent: string
  isDark: boolean
}

export interface SlotRect {
  index: number
  x: number
  y: number
  w: number
  h: number
}

export interface LayoutGeometry {
  canvasW: number
  canvasH: number
  slots: SlotRect[]
  groupX: number
  groupY: number
  groupW: number
  groupH: number
  headerH: number
  footerTopY: number
  footerH: number
}

export const PHOTOBOOTH_LAYOUTS: PhotoboothLayoutSpec[] = [
  {
    key: 'grid-2x2',
    label: 'Lưới 2×2',
    sublabel: '4×6" · 4 ảnh',
    cols: 2,
    rows: 2,
    count: 4,
    canvasW: 1200,
    canvasH: 1800,
    previewMaxWidth: 332,
  },
  {
    key: 'strip-4',
    label: '4-Cut Dọc',
    sublabel: '2×6" · 4 ảnh',
    cols: 1,
    rows: 4,
    count: 4,
    canvasW: 760,
    canvasH: 2280,
    previewMaxWidth: 234,
  },
  {
    key: 'strip-3',
    label: '3-Cut Dọc',
    sublabel: '2×6" · 3 ảnh',
    cols: 1,
    rows: 3,
    count: 3,
    canvasW: 760,
    canvasH: 2040,
    previewMaxWidth: 238,
  },
  {
    key: 'big-2',
    label: '2-Cut Lớn',
    sublabel: '4×6" · 2 ảnh',
    cols: 1,
    rows: 2,
    count: 2,
    canvasW: 1200,
    canvasH: 1800,
    previewMaxWidth: 324,
  },
  {
    key: 'grid-2x3',
    label: 'Lưới 2×3',
    sublabel: '4×6" · 6 ảnh',
    cols: 2,
    rows: 3,
    count: 6,
    canvasW: 1200,
    canvasH: 1800,
    previewMaxWidth: 332,
  },
]

export const PHOTOBOOTH_FRAMES: PhotoboothFrameSpec[] = [
  {
    key: 'velvet-ribbon',
    label: 'Nhung Đỏ Ruy Băng',
    tagline: 'Viền sóng & nơ nhung 3D',
    swatchBg: '#7A1924',
    swatchAccent: '#E3DCD2',
    isDark: true,
  },
  {
    key: 'coquette-bouquet',
    label: 'Ruy Băng & Gấu Hoa',
    tagline: 'Ren kem, gấu & bó hoa',
    swatchBg: '#FCEBF0',
    swatchAccent: '#D892A3',
    isDark: false,
  },
  {
    key: 'giay-khen',
    label: 'Giấy Khen 2026',
    tagline: 'Bằng khen & dấu mộc đỏ',
    swatchBg: '#FBF3DF',
    swatchAccent: '#9F2B2A',
    isDark: false,
  },
  {
    key: 'spotify-2026',
    label: 'Spotify · Batch 2026',
    tagline: 'Thanh nhạc 20:22 — 20:26',
    swatchBg: '#16171B',
    swatchAccent: '#1DB954',
    isDark: true,
  },
  {
    key: 'cinema-caramel',
    label: 'Vé Điện Ảnh',
    tagline: 'Nền gỗ sao & cuống vé',
    swatchBg: '#462B20',
    swatchAccent: '#EADEC8',
    isDark: false,
  },
  {
    key: 'airmail-saigon',
    label: 'Bưu Thiệp Airmail',
    tagline: 'Tem thư, dấu tròn & QR',
    swatchBg: '#EFE6D4',
    swatchAccent: '#2C4968',
    isDark: false,
  },
]

export const FILM_FILTER_OPTIONS: {
  key: FilmFilterKey
  label: string
  cssFilter: string
}[] = [
  {
    key: 'kodak',
    label: 'Kodak Warm',
    cssFilter: 'contrast(1.06) saturate(1.1) sepia(0.14)',
  },
  {
    key: 'peach',
    label: 'Hồng Đào',
    cssFilter: 'brightness(1.06) contrast(1.02) saturate(1.09) sepia(0.08)',
  },
  {
    key: 'studio',
    label: 'Sáng Trong',
    cssFilter: 'brightness(1.05) contrast(1.03) saturate(0.95)',
  },
  {
    key: 'bw',
    label: 'Đen Trắng',
    cssFilter: 'grayscale(1) contrast(1.15) brightness(1.02)',
  },
]

export const QUICK_BOOTH_CAPTIONS: string[] = [
  'Cuối cùng cũng ra trường!',
  'Besties mãi đỉnh',
  'Cạ cứng chạy deadline',
  'Thanh xuân rực rỡ',
]

export function getLayoutSpec(key: PhotoboothLayoutKey): PhotoboothLayoutSpec {
  return PHOTOBOOTH_LAYOUTS.find((l) => l.key === key) ?? PHOTOBOOTH_LAYOUTS[0]
}

/**
 * Per-frame & per-layout composition geometry so each frame gets authentic studio proportions
 * (e.g. Velvet Ribbon & Cinema Ticket get dramatic editorial headers; Spotify gets a full Now Playing deck).
 */
export function getLayoutGeometry(
  layoutKey: PhotoboothLayoutKey,
  frameKey: PhotoboothFrameKey = 'velvet-ribbon',
): LayoutGeometry {
  const spec = getLayoutSpec(layoutKey)
  const { canvasW, canvasH, cols, rows } = spec
  const isStrip = cols === 1 && rows >= 3

  let outerPadX = isStrip ? 64 : 88
  let headerH = isStrip ? 116 : 124
  let footerH = isStrip ? 330 : 290
  let gapX = cols > 1 ? 26 : 0
  let gapY = isStrip ? 24 : rows === 3 ? 22 : 26

  if (frameKey === 'velvet-ribbon') {
    outerPadX = isStrip ? 86 : 112
    headerH = isStrip ? 276 : 336
    footerH = isStrip ? 176 : 168
    gapX = cols > 1 ? 26 : 0
    gapY = isStrip ? 24 : rows === 3 ? 20 : 26
  } else if (frameKey === 'coquette-bouquet') {
    outerPadX = isStrip ? 66 : 90
    headerH = isStrip ? 128 : 136
    footerH = isStrip ? 344 : 316
  } else if (frameKey === 'giay-khen') {
    outerPadX = isStrip ? 74 : 104
    headerH = isStrip ? 268 : 284
    footerH = isStrip ? 256 : 244
  } else if (frameKey === 'spotify-2026') {
    outerPadX = isStrip ? 56 : 78
    headerH = isStrip ? 104 : 108
    footerH = isStrip ? 378 : 352
    gapX = cols > 1 ? 22 : 0
    gapY = isStrip ? 20 : 22
  } else if (frameKey === 'cinema-caramel') {
    outerPadX = isStrip ? 84 : 116
    headerH = isStrip ? 256 : 284
    footerH = isStrip ? 132 : 124
    gapX = cols > 1 ? 22 : 0
    gapY = isStrip ? 20 : 22
  } else if (frameKey === 'airmail-saigon') {
    outerPadX = isStrip ? 62 : 84
    headerH = isStrip ? 104 : 110
    footerH = isStrip ? 338 : 312
  }

  const availW = canvasW - outerPadX * 2
  const availH = canvasH - headerH - footerH

  let slotW = (availW - gapX * (cols - 1)) / cols
  let slotH = (availH - gapY * (rows - 1)) / rows

  const targetRatio =
    layoutKey === 'grid-2x2'
      ? 0.9
      : layoutKey === 'big-2'
        ? 1.5
        : layoutKey === 'grid-2x3'
          ? 1.24
          : 1.34

  if (slotW / slotH > targetRatio) {
    slotW = slotH * targetRatio
  } else {
    slotH = slotW / targetRatio
  }

  const groupW = slotW * cols + gapX * (cols - 1)
  const groupH = slotH * rows + gapY * (rows - 1)
  const groupX = (canvasW - groupW) / 2
  const groupY = headerH + (availH - groupH) / 2

  const slots: SlotRect[] = []
  let idx = 0
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      slots.push({
        index: idx,
        x: groupX + c * (slotW + gapX),
        y: groupY + r * (slotH + gapY),
        w: slotW,
        h: slotH,
      })
      idx += 1
    }
  }

  return {
    canvasW,
    canvasH,
    slots,
    groupX,
    groupY,
    groupW,
    groupH,
    headerH: groupY,
    footerTopY: groupY + groupH,
    footerH: canvasH - (groupY + groupH),
  }
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>()

export function loadCachedImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  const existing = imageCache.get(src)
  if (existing) return existing

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
  if (!src.startsWith('data:')) {
    imageCache.set(src, promise)
  }
  return promise
}

const qrCache = new Map<string, Promise<HTMLImageElement | null>>()

function loadQrImage(
  url: string,
  darkHex: string,
  lightHex: string,
): Promise<HTMLImageElement | null> {
  const key = `${url}|${darkHex}|${lightHex}`
  const existing = qrCache.get(key)
  if (existing) return existing

  const promise = QRCode.toDataURL(url, {
    width: 220,
    margin: 1,
    color: { dark: darkHex, light: lightHex },
  })
    .then((dataUrl) => loadCachedImage(dataUrl))
    .catch(() => null)

  qrCache.set(key, promise)
  return promise
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = dw / dh
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / boxRatio
    sy = (img.naturalHeight - sh) / 2
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

function drawSticker(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  targetW: number,
  rotateDeg = 0,
  shadowAlpha = 0.2,
  shadowBlur = 16,
) {
  if (!img || img.naturalWidth === 0) return
  const targetH = (targetW * img.naturalHeight) / img.naturalWidth
  ctx.save()
  ctx.translate(cx, cy)
  if (rotateDeg !== 0) {
    ctx.rotate((rotateDeg * Math.PI) / 180)
  }
  if (shadowAlpha > 0) {
    ctx.shadowColor = `rgba(38, 16, 20, ${shadowAlpha})`
    ctx.shadowBlur = shadowBlur
    ctx.shadowOffsetY = 7
    ctx.shadowOffsetX = 2
  }
  ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH)
  ctx.restore()
}

/** Tactile woven oatmeal linen / parchment paper texture (no random flicker across redraws) */
function drawLinenPaperTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseColor: string,
  weaveAlpha = 0.045,
) {
  ctx.save()
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, w, h)

  // Subtle cross-woven linen threads
  ctx.strokeStyle = `rgba(72, 58, 44, ${weaveAlpha})`
  ctx.lineWidth = 1
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  ctx.strokeStyle = `rgba(255, 252, 245, ${weaveAlpha * 1.4})`
  for (let x = 0; x < w; x += 7) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }

  // Deterministic organic paper speckles
  let seed = 4242
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  ctx.fillStyle = `rgba(92, 74, 58, ${weaveAlpha * 1.35})`
  for (let i = 0; i < 650; i += 1) {
    ctx.fillRect(next() * w, next() * h, 1 + next() * 1.6, 1 + next() * 1.6)
  }
  ctx.restore()
}

/** Smooth continuous wavy scalloped postage mat (inspired by Save the Date velvet burgundy card!) */
function drawSmoothWavyMat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  waveR: number,
  fillStyle: string | CanvasGradient,
) {
  ctx.save()
  ctx.fillStyle = fillStyle
  ctx.shadowColor = 'rgba(42, 18, 22, 0.22)'
  ctx.shadowBlur = 22
  ctx.shadowOffsetY = 8

  // Base inner rect
  ctx.fillRect(x, y, w, h)
  ctx.shadowColor = 'transparent'

  // Draw generous overlapping smooth circular wave lobes around the entire perimeter
  const topCount = Math.max(6, Math.round(w / (waveR * 2.15)))
  const sideCount = Math.max(8, Math.round(h / (waveR * 2.15)))
  const stepX = w / topCount
  const stepY = h / sideCount

  ctx.beginPath()
  for (let i = 0; i <= topCount; i += 1) {
    ctx.moveTo(x + i * stepX + waveR, y)
    ctx.arc(x + i * stepX, y, waveR, 0, Math.PI * 2)
    ctx.moveTo(x + i * stepX + waveR, y + h)
    ctx.arc(x + i * stepX, y + h, waveR, 0, Math.PI * 2)
  }
  for (let j = 0; j <= sideCount; j += 1) {
    ctx.moveTo(x + waveR, y + j * stepY)
    ctx.arc(x, y + j * stepY, waveR, 0, Math.PI * 2)
    ctx.moveTo(x + w + waveR, y + j * stepY)
    ctx.arc(x + w, y + j * stepY, waveR, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.restore()
}

/** Ruffled cream scalloped lace panel for Coquette frame */
function drawScallopedLaceRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scallopR: number,
  fillColor: string,
  strokeColor: string,
) {
  ctx.save()
  ctx.fillStyle = fillColor
  ctx.shadowColor = 'rgba(130, 76, 92, 0.1)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 5
  roundedRectPath(ctx, x, y, w, h, 14)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  const step = scallopR * 1.65
  const topCount = Math.max(4, Math.round(w / step))
  const sideCount = Math.max(6, Math.round(h / step))
  const stepX = w / topCount
  const stepY = h / sideCount

  for (let i = 0; i <= topCount; i += 1) {
    ctx.beginPath()
    ctx.arc(x + i * stepX, y, scallopR, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + i * stepX, y + h, scallopR, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let j = 0; j <= sideCount; j += 1) {
    ctx.beginPath()
    ctx.arc(x, y + j * stepY, scallopR, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + w, y + j * stepY, scallopR, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.save()
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 1.6
  ctx.setLineDash([5, 5])
  roundedRectPath(ctx, x + 6, y + 6, w - 12, h - 12, 10)
  ctx.stroke()
  ctx.restore()

  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 1.7
  for (let i = 0; i <= topCount; i += 1) {
    ctx.beginPath()
    ctx.arc(x + i * stepX, y, scallopR, Math.PI, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x + i * stepX, y + h, scallopR, 0, Math.PI)
    ctx.stroke()
  }
  for (let j = 0; j <= sideCount; j += 1) {
    ctx.beginPath()
    ctx.arc(x, y + j * stepY, scallopR, Math.PI * 0.5, Math.PI * 1.5)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x + w, y + j * stepY, scallopR, -Math.PI * 0.5, Math.PI * 0.5)
    ctx.stroke()
  }
  ctx.restore()
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  color: string,
  rotateDeg = 0,
) {
  const innerR = outerR * 0.44
  ctx.save()
  ctx.translate(cx, cy)
  if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = (i * Math.PI) / 5 - Math.PI / 2
    const px = Math.cos(angle) * r
    const py = Math.sin(angle) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawWalnutWoodBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  ctx.save()
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#4B2F23')
  g.addColorStop(0.5, '#3A2319')
  g.addColorStop(1, '#2D1A12')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  // Organic vertical walnut wood grain streaks
  for (let x = 0; x < w; x += 9) {
    const alpha = 0.04 + ((x * 13) % 7) * 0.012
    ctx.fillStyle = x % 2 === 0 ? `rgba(22, 11, 7, ${alpha})` : `rgba(128, 86, 62, ${alpha * 0.85})`
    ctx.fillRect(x, 0, 3 + (x % 4), h)
  }

  // Scattered creamy vintage stars along outer wood border (Caramel Click signature!)
  const stars: [number, number, number, number][] = [
    [w * 0.14, 34, 15, -10],
    [w * 0.48, 28, 17, 8],
    [w * 0.72, 36, 14, -6],
    [w * 0.91, 44, 16, 12],
    [34, h * 0.16, 16, 12],
    [30, h * 0.44, 14, -14],
    [34, h * 0.74, 16, 8],
    [w - 34, h * 0.24, 15, -10],
    [w - 32, h * 0.56, 17, 10],
    [w - 36, h * 0.84, 15, -8],
    [w * 0.26, h - 32, 15, 6],
    [w * 0.68, h - 30, 16, -12],
  ]
  stars.forEach(([sx, sy, sr, rot]) =>
    drawFivePointStar(ctx, sx, sy, sr, 'rgba(234, 222, 200, 0.82)', rot),
  )
  ctx.restore()
}

function drawAirmailBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  thickness: number,
) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.rect(thickness, thickness, w - thickness * 2, h - thickness * 2)
  ctx.clip('evenodd')

  ctx.fillStyle = '#EFE6D4'
  ctx.fillRect(0, 0, w, h)

  const stripeW = 24
  const gap = 16
  ctx.translate(w / 2, h / 2)
  ctx.rotate((-38 * Math.PI) / 180)
  const diag = Math.hypot(w, h) * 1.15
  let idx = 0
  for (let x = -diag; x < diag; x += stripeW + gap) {
    ctx.fillStyle = idx % 2 === 0 ? '#A9383C' : '#2C4968'
    ctx.fillRect(x, -diag, stripeW, diag * 2)
    idx += 1
  }
  ctx.restore()
}

function drawCircularPostmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  topText: string,
  centerText: string,
  bottomText: string,
  color: string,
  rotateDeg = -14,
  withPostalWaves = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((rotateDeg * Math.PI) / 180)
  ctx.strokeStyle = color
  ctx.fillStyle = color

  // Double ink ring
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2)
  ctx.stroke()

  // Center date band
  ctx.beginPath()
  ctx.moveTo(-(r - 12), -14)
  ctx.lineTo(r - 12, -14)
  ctx.moveTo(-(r - 12), 14)
  ctx.lineTo(r - 12, 14)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 13px "Manrope", sans-serif'
  ctx.fillText(topText, 0, -(r - 24))
  ctx.font = '700 15px "Manrope", sans-serif'
  ctx.fillText(centerText, 0, 1)
  ctx.font = '600 12px "Manrope", sans-serif'
  ctx.fillText(bottomText, 0, r - 24)

  if (withPostalWaves) {
    // Wavy postal cancellation lines trailing to the left
    ctx.lineWidth = 1.8
    for (let k = -2; k <= 2; k += 1) {
      const wy = k * 10
      ctx.beginPath()
      ctx.moveTo(-r - 6, wy)
      for (let s = 0; s < 4; s += 1) {
        const sx = -r - 6 - s * 22
        ctx.quadraticCurveTo(sx - 6, wy - 4, sx - 11, wy)
        ctx.quadraticCurveTo(sx - 16, wy + 4, sx - 22, wy)
      }
      ctx.stroke()
    }
  }
  ctx.restore()
}

function drawMiniBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  const pattern = [
    2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 1, 2, 3,
    1, 2, 1, 2, 1, 3, 1, 1, 2,
  ]
  const totalUnits = pattern.reduce((a, b) => a + b, 0)
  const unit = w / totalUnits
  let cursor = x
  ctx.save()
  ctx.fillStyle = color
  pattern.forEach((units, i) => {
    const segW = units * unit
    if (i % 2 === 0) {
      ctx.fillRect(cursor, y, Math.max(1.5, segW - 0.5), h)
    }
    cursor += segW
  })
  ctx.restore()
}

/** Authentic Spotify scannable audio waveform pill bar */
function drawSpotifyCode(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  maxBarH: number,
) {
  const bars = [
    0.25, 0.55, 0.35, 0.85, 0.6, 0.4, 0.95, 0.72, 0.3, 0.8, 0.5, 1.0, 0.65,
    0.4, 0.88, 0.55, 0.3, 0.75, 0.92, 0.48, 0.62, 0.35, 0.7, 0.28,
  ]
  ctx.save()
  const startX = cx - width / 2
  // Small Spotify 3-arc circle emblem on left
  const emblemR = maxBarH * 0.46
  const emblemCx = startX + emblemR
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.arc(emblemCx, cy, emblemR, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#141518'
  ctx.lineCap = 'round'
  ctx.lineWidth = 2.4
  ;[-0.28, 0.04, 0.34].forEach((offset, idx) => {
    const span = 0.58 - idx * 0.09
    ctx.beginPath()
    ctx.arc(
      emblemCx,
      cy + emblemR * (0.72 + offset),
      emblemR * (1.1 - idx * 0.14),
      -Math.PI / 2 - span,
      -Math.PI / 2 + span,
    )
    ctx.stroke()
  })

  // Waveform bars
  const barsStartX = emblemCx + emblemR + 18
  const barsAreaW = width - (barsStartX - startX)
  const step = barsAreaW / bars.length
  const barW = Math.max(3, step * 0.54)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  bars.forEach((ratio, i) => {
    const bh = Math.max(6, ratio * maxBarH)
    roundedRectPath(ctx, barsStartX + i * step, cy - bh / 2, barW, bh, barW / 2)
    ctx.fill()
  })
  ctx.restore()
}

/** Crisp Spotify playback transport controls (Shuffle · Prev · Circle Pause · Next · Repeat) */
function drawSpotifyControls(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spanW: number,
) {
  ctx.save()
  ctx.strokeStyle = 'rgba(255,255,255,0.72)'
  ctx.fillStyle = '#FFFFFF'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Center white circle Pause button
  const playR = 30
  ctx.beginPath()
  ctx.arc(cx, cy, playR, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#121316'
  roundedRectPath(ctx, cx - 10, cy - 12, 7, 24, 2.5)
  ctx.fill()
  roundedRectPath(ctx, cx + 3, cy - 12, 7, 24, 2.5)
  ctx.fill()

  // Prev icon
  const prevX = cx - spanW * 0.25
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(prevX - 14, cy - 12, 4, 24)
  ctx.beginPath()
  ctx.moveTo(prevX - 8, cy)
  ctx.lineTo(prevX + 12, cy - 12)
  ctx.lineTo(prevX + 12, cy + 12)
  ctx.closePath()
  ctx.fill()

  // Next icon
  const nextX = cx + spanW * 0.25
  ctx.fillRect(nextX + 10, cy - 12, 4, 24)
  ctx.beginPath()
  ctx.moveTo(nextX + 8, cy)
  ctx.lineTo(nextX - 12, cy - 12)
  ctx.lineTo(nextX - 12, cy + 12)
  ctx.closePath()
  ctx.fill()

  // Shuffle icon (left, subtle)
  const shufX = cx - spanW * 0.46
  ctx.strokeStyle = 'rgba(255,255,255,0.62)'
  ctx.beginPath()
  ctx.moveTo(shufX - 12, cy - 8)
  ctx.lineTo(shufX - 3, cy - 8)
  ctx.lineTo(shufX + 5, cy + 8)
  ctx.lineTo(shufX + 12, cy + 8)
  ctx.moveTo(shufX - 12, cy + 8)
  ctx.lineTo(shufX - 3, cy + 8)
  ctx.lineTo(shufX + 5, cy - 8)
  ctx.lineTo(shufX + 12, cy - 8)
  ctx.stroke()

  // Repeat icon (right, Spotify emerald green!)
  const repX = cx + spanW * 0.46
  ctx.strokeStyle = '#1DB954'
  roundedRectPath(ctx, repX - 12, cy - 9, 24, 18, 6)
  ctx.stroke()
  ctx.fillStyle = '#1DB954'
  ctx.beginPath()
  ctx.arc(repX, cy + 17, 2.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Glowing green Spotify Heart icon */
function drawHeartIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  const s = size / 24
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(0, 7)
  ctx.bezierCurveTo(-12, -2, -14, -12, -6, -12)
  ctx.bezierCurveTo(-2, -12, 0, -8, 0, -6)
  ctx.bezierCurveTo(0, -8, 2, -12, 6, -12)
  ctx.bezierCurveTo(14, -12, 12, -2, 0, 7)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/** Cute scalloped paper sticker tag ("the cutest!" / "so proud!") overlapping photo edge */
function drawCutePaperTag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  line1: string,
  line2: string,
  rotateDeg = -10,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((rotateDeg * Math.PI) / 180)
  ctx.shadowColor = 'rgba(35, 18, 12, 0.25)'
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 5

  // Scalloped cloud/badge silhouette
  const bumps = 14
  ctx.fillStyle = '#F7F1E4'
  ctx.beginPath()
  for (let i = 0; i < bumps; i += 1) {
    const a = (i / bumps) * Math.PI * 2
    const bx = Math.cos(a) * rx * 0.84
    const by = Math.sin(a) * ry * 0.84
    ctx.moveTo(bx + 18, by)
    ctx.arc(bx, by, 19, 0, Math.PI * 2)
  }
  ctx.fill()

  ctx.shadowColor = 'transparent'
  ctx.beginPath()
  ctx.ellipse(0, 0, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(92, 62, 46, 0.35)'
  ctx.lineWidth = 1.6
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.ellipse(0, 0, rx * 0.72, ry * 0.7, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = '#4A2E22'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'italic 500 22px "Newsreader", Georgia, serif'
  ctx.fillText(line1, 0, -10)
  ctx.font = 'italic 600 24px "Newsreader", Georgia, serif'
  ctx.fillText(line2, 0, 14)
  ctx.restore()
}

/** Iconic glowing orange-amber Konica/Contax 35mm analog camera date burn */
function drawAnalogDateBurn(
  ctx: CanvasRenderingContext2D,
  slot: SlotRect,
  dateDots: string,
) {
  // Parse "15 . 08 . 2027" -> "'27 08 15"
  const parts = dateDots.match(/\d+/g)
  const stamp =
    parts && parts.length >= 3
      ? `'${parts[2].slice(-2)} ${parts[1].padStart(2, '0')} ${parts[0].padStart(2, '0')}`
      : `'26 08 15`
  ctx.save()
  ctx.font = `700 ${Math.max(16, Math.round(slot.w * 0.044))}px ui-monospace, "SFMono-Regular", monospace`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.shadowColor = 'rgba(255, 90, 20, 0.85)'
  ctx.shadowBlur = 8
  ctx.fillStyle = 'rgba(255, 166, 76, 0.94)'
  ctx.fillText(stamp, slot.x + slot.w - 16, slot.y + slot.h - 14)
  ctx.restore()
}

export interface RenderPhotoboothParams {
  canvas: HTMLCanvasElement
  layoutKey: PhotoboothLayoutKey
  frameKey: PhotoboothFrameKey
  filterCss: string
  photos: (string | null)[]
  guestName: string
  customCaption?: string
  showFilmDateStamp?: boolean
  spotifyTrackTitle?: string
  spotifyTrackDuration?: string
  config: InvitationConfig
  qrTargetUrl: string
  renderScale?: number
  isCancelled?: () => boolean
}

export async function renderPhotoboothToCanvas({
  canvas,
  layoutKey,
  frameKey,
  filterCss,
  photos,
  guestName,
  customCaption = '',
  showFilmDateStamp = true,
  spotifyTrackTitle = '',
  spotifyTrackDuration = '',
  config,
  qrTargetUrl,
  renderScale = 1,
  isCancelled,
}: RenderPhotoboothParams): Promise<void> {
  const geo = getLayoutGeometry(layoutKey, frameKey)
  const {
    canvasW,
    canvasH,
    slots,
    groupX,
    groupY,
    groupW,
    groupH,
    headerH,
    footerTopY,
    footerH,
  } = geo
  const isStrip = layoutKey === 'strip-4' || layoutKey === 'strip-3'
  const cleanCaption = customCaption.trim()

  const slotPhotosPromise = Promise.all(
    slots.map((slot) =>
      photos[slot.index] ? loadCachedImage(photos[slot.index]!) : Promise.resolve(null),
    ),
  )

  const [
    slotImages,
    velvetBowImg,
    satinBowImg,
    bearImg,
    bouquetImg,
    heartRibbonImg,
    camImg,
    capImg,
    stampImg,
    qrImg,
  ] = await Promise.all([
    slotPhotosPromise,
    frameKey === 'velvet-ribbon'
      ? loadCachedImage('/assets/stickers/booth-velvet-bow.png')
      : Promise.resolve(null),
    frameKey === 'coquette-bouquet'
      ? loadCachedImage('/assets/stickers/booth-bow.png')
      : Promise.resolve(null),
    frameKey === 'coquette-bouquet' || frameKey === 'giay-khen'
      ? loadCachedImage('/assets/stickers/booth-bear.png')
      : Promise.resolve(null),
    frameKey === 'coquette-bouquet'
      ? loadCachedImage('/assets/stickers/booth-bouquet.png')
      : Promise.resolve(null),
    frameKey === 'coquette-bouquet'
      ? loadCachedImage('/assets/stickers/booth-heart-ribbon.png')
      : Promise.resolve(null),
    frameKey === 'cinema-caramel' || frameKey === 'airmail-saigon'
      ? loadCachedImage('/assets/stickers/booth-camera.png')
      : Promise.resolve(null),
    frameKey === 'cinema-caramel'
      ? loadCachedImage('/assets/stickers/booth-cap.png')
      : Promise.resolve(null),
    frameKey === 'airmail-saigon'
      ? loadCachedImage('/assets/stickers/booth-stamp.png')
      : Promise.resolve(null),
    frameKey === 'airmail-saigon'
      ? loadQrImage(qrTargetUrl, '#2C4968', '#EFE6D4')
      : Promise.resolve(null),
  ])

  if (isCancelled?.()) return

  canvas.width = Math.round(canvasW * renderScale)
  canvas.height = Math.round(canvasH * renderScale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.scale(renderScale, renderScale)

  // =========================================================================
  // 1. FRAME BACKDROP, PAPER TEXTURE & HEADER ARTWORK
  // =========================================================================
  if (frameKey === 'velvet-ribbon') {
    // Oatmeal linen card paper underneath a bold wavy-scalloped deep burgundy velvet mat!
    drawLinenPaperTexture(ctx, canvasW, canvasH, '#DFD8CE', 0.05)

    const matInsetX = isStrip ? 42 : 56
    const matInsetY = isStrip ? 44 : 54
    const matGrad = ctx.createLinearGradient(0, matInsetY, canvasW, canvasH - matInsetY)
    matGrad.addColorStop(0, '#821B27')
    matGrad.addColorStop(0.5, '#721520')
    matGrad.addColorStop(1, '#61101A')

    drawSmoothWavyMat(
      ctx,
      matInsetX,
      matInsetY,
      canvasW - matInsetX * 2,
      canvasH - matInsetY * 2,
      isStrip ? 20 : 26,
      matGrad,
    )

    // Expressive asymmetric calligraphy header inside top of burgundy mat
    ctx.save()
    ctx.fillStyle = '#FBF5EE'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    const scriptX = groupX + 4
    ctx.font = `400 ${isStrip ? 74 : 98}px "Great Vibes", cursive`
    ctx.fillText('Save the', scriptX, matInsetY + (isStrip ? 84 : 108))
    ctx.font = `400 ${isStrip ? 80 : 106}px "Great Vibes", cursive`
    ctx.fillText(config.scriptTitle, scriptX + (isStrip ? 26 : 38), matInsetY + (isStrip ? 156 : 196))

    // Date positioned cleanly to the left of the trailing velvet ribbon tails
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(251, 245, 238, 0.92)'
    ctx.font = `300 ${isStrip ? 24 : 33}px "Newsreader", Georgia, serif`
    ctx.fillText(
      config.dateDots.replace(/\s+/g, ''),
      canvasW * (isStrip ? 0.56 : 0.62),
      groupY - (isStrip ? 26 : 36),
    )
    ctx.restore()
  } else if (frameKey === 'coquette-bouquet') {
    // Soft vertical pastel blush gingham paper with woven linen texture
    drawLinenPaperTexture(ctx, canvasW, canvasH, '#FFF7F9', 0.03)
    const stripe = 34
    ctx.fillStyle = 'rgba(247, 214, 224, 0.44)'
    for (let x = 0; x < canvasW; x += stripe * 2) {
      ctx.fillRect(x, 0, stripe, canvasH)
    }

    // Ruffled scalloped ivory lace mat wrapping photos
    const lacePadX = isStrip ? 22 : 28
    const lacePadY = isStrip ? 22 : 26
    drawScallopedLaceRect(
      ctx,
      groupX - lacePadX,
      groupY - lacePadY,
      groupW + lacePadX * 2,
      groupH + lacePadY * 2,
      isStrip ? 14 : 17,
      '#FFFDF9',
      '#DFA9B8',
    )

    // Delicate header with ribbon heart accent
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#9D5C6E'
    ctx.font = `500 ${isStrip ? 18 : 21}px "Manrope", sans-serif`
    ctx.fillText('CLASS OF 2026  ·  GRADUATION MEMORIES', canvasW / 2, headerH * 0.46)
  } else if (frameKey === 'giay-khen') {
    // Vintage Vietnamese Commendation Certificate Parchment!
    drawLinenPaperTexture(ctx, canvasW, canvasH, '#FBF3DF', 0.045)

    // Double ceremonial crimson & antique gold certificate border
    const m1 = isStrip ? 26 : 36
    const m2 = m1 + 12
    ctx.strokeStyle = '#9E2A2B'
    ctx.lineWidth = 4.5
    ctx.strokeRect(m1, m1, canvasW - m1 * 2, canvasH - m1 * 2)

    ctx.strokeStyle = '#C49A45'
    ctx.lineWidth = 2
    ctx.strokeRect(m2, m2, canvasW - m2 * 2, canvasH - m2 * 2)

    // Ornamental corner squares
    const cSz = isStrip ? 18 : 22
    ;[
      [m1, m1],
      [canvasW - m1 - cSz, m1],
      [m1, canvasH - m1 - cSz],
      [canvasW - m1 - cSz, canvasH - m1 - cSz],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#9E2A2B'
      ctx.fillRect(cx, cy, cSz, cSz)
      ctx.strokeStyle = '#FBF3DF'
      ctx.lineWidth = 1.6
      ctx.strokeRect(cx + 4, cy + 4, cSz - 8, cSz - 8)
    })

    // Official-yet-adorable Certificate Header
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#5C4332'
    ctx.font = `600 ${isStrip ? 15 : 18}px "Manrope", sans-serif`
    ctx.fillText('HỘI ĐỒNG THANH XUÂN  ·  KHÓA 2022 – 2026', canvasW / 2, m2 + (isStrip ? 36 : 42))

    // Gold decorative divider
    ctx.fillStyle = '#C49A45'
    ctx.fillRect(canvasW / 2 - 70, m2 + (isStrip ? 56 : 64), 140, 2)

    ctx.fillStyle = '#A12527'
    ctx.font = `600 ${isStrip ? 56 : 68}px "Newsreader", Georgia, serif`
    ctx.fillText('GIẤY KHEN', canvasW / 2, m2 + (isStrip ? 104 : 116))

    ctx.fillStyle = '#3B2820'
    ctx.font = `600 ${isStrip ? 21 : 25}px "Manrope", sans-serif`
    ctx.fillText(`TẶNG BẠN: ${guestName.toUpperCase()}`, canvasW / 2, m2 + (isStrip ? 152 : 170))

    ctx.fillStyle = '#73533E'
    ctx.font = `italic 400 ${isStrip ? 21 : 24}px "Newsreader", Georgia, serif`
    ctx.fillText(
      `Đã đạt thành tích “${cleanCaption || 'Cạ cứng thanh xuân xuất sắc'}”`,
      canvasW / 2,
      m2 + (isStrip ? 190 : 210),
    )
  } else if (frameKey === 'spotify-2026') {
    // Sleek matte obsidian Spotify Now Playing frame with subtle emerald ambient radial sheen
    const bg = ctx.createLinearGradient(0, 0, 0, canvasH)
    bg.addColorStop(0, '#1B1D22')
    bg.addColorStop(0.55, '#121316')
    bg.addColorStop(1, '#0C0D0F')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvasW, canvasH)

    const glow = ctx.createRadialGradient(
      canvasW * 0.5,
      footerTopY + 120,
      20,
      canvasW * 0.5,
      footerTopY + 120,
      canvasW * 0.65,
    )
    glow.addColorStop(0, 'rgba(29, 185, 84, 0.14)')
    glow.addColorStop(1, 'rgba(29, 185, 84, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, footerTopY - 60, canvasW, footerH + 60)

    // Top Spotify Playing From Album bar
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    ctx.font = `500 ${isStrip ? 14 : 16}px "Manrope", sans-serif`
    ctx.fillText('PLAYING FROM ALBUM', canvasW / 2, headerH * 0.36)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `600 ${isStrip ? 17 : 20}px "Manrope", sans-serif`
    ctx.fillText('FOUR YEARS WITH YOU · CLASS OF 2026', canvasW / 2, headerH * 0.68)
  } else if (frameKey === 'cinema-caramel') {
    // Rich dark walnut wood-grain backdrop with scattered stars + Cream serrated Cinema Ticket!
    drawWalnutWoodBackdrop(ctx, canvasW, canvasH)

    const ticketX = isStrip ? 56 : 74
    const ticketY = isStrip ? 62 : 66
    const ticketW = canvasW - ticketX * 2
    const ticketH = canvasH - ticketY * 2

    // Warm cream parchment cinema ticket sheet
    ctx.save()
    ctx.shadowColor = 'rgba(12, 6, 4, 0.45)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 8
    ctx.fillStyle = '#EDE2CE'
    ctx.fillRect(ticketX, ticketY, ticketW, ticketH)
    ctx.restore()

    // Subtle vintage postage notches punched into left/right edges of ticket
    ctx.save()
    ctx.fillStyle = '#3B231A'
    for (let ny = ticketY + 24; ny < ticketY + ticketH - 18; ny += 28) {
      ctx.beginPath()
      ctx.arc(ticketX, ny, 6.5, 0, Math.PI * 2)
      ctx.arc(ticketX + ticketW, ny, 6.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // Top cinema ticket header metadata & vertical stub divider (Caramel Click signature!)
    const stubSplitX = ticketX + ticketW * 0.72
    const headerBottomY = groupY - 22

    // Top & bottom semi-circular stub notches on header divider
    ctx.save()
    ctx.strokeStyle = 'rgba(78, 52, 38, 0.38)'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.moveTo(stubSplitX, ticketY + 18)
    ctx.lineTo(stubSplitX, headerBottomY)
    ctx.stroke()
    ctx.restore()

    ctx.fillStyle = '#3B231A'
    ctx.beginPath()
    ctx.arc(stubSplitX, ticketY, 14, 0, Math.PI)
    ctx.fill()

    // Left ticket metadata
    const tx = ticketX + (isStrip ? 26 : 38)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#3C241B'
    ctx.font = `600 ${isStrip ? 30 : 40}px "Newsreader", Georgia, serif`
    ctx.fillText('GRADUATION CLICK', tx, ticketY + (isStrip ? 46 : 56))

    ctx.fillStyle = '#7A5440'
    ctx.font = `500 ${isStrip ? 14 : 16}px "Manrope", sans-serif`
    ctx.fillText('FILM: FOUR YEARS IN A SNAPSHOT', tx, ticketY + (isStrip ? 80 : 94))

    ctx.fillStyle = '#4A2F24'
    ctx.font = `500 ${isStrip ? 14 : 17}px "Manrope", sans-serif`
    ctx.fillText(`Guest: ${guestName}`, tx, ticketY + (isStrip ? 116 : 134))
    ctx.fillText(
      `Date: ${config.dateDots.replace(/\s+/g, '')}`,
      tx,
      ticketY + (isStrip ? 142 : 164),
    )

    if (!isStrip) {
      ctx.fillText('Seat: VIP · 26', tx + 310, ticketY + 134)
      ctx.fillText('Class of 2026', tx + 310, ticketY + 164)
    }

    ctx.fillStyle = '#8B5E47'
    ctx.font = `italic 400 ${isStrip ? 16 : 19}px "Newsreader", Georgia, serif`
    ctx.fillText(
      `“${cleanCaption || 'Wish you have a wonderful graduation day!'}”`,
      tx,
      ticketY + (isStrip ? 174 : 202),
    )

    // Right stub barcode
    const barW = ticketW * 0.21
    drawMiniBarcode(
      ctx,
      stubSplitX + (ticketX + ticketW - stubSplitX - barW) / 2,
      ticketY + (isStrip ? 118 : 136),
      barW,
      isStrip ? 36 : 42,
      '#4A2F24',
    )
  } else {
    // Airmail Saigon Postcard
    drawLinenPaperTexture(ctx, canvasW, canvasH, '#EFE6D4', 0.048)
    drawAirmailBorder(ctx, canvasW, canvasH, isStrip ? 18 : 24)

    const inset = isStrip ? 30 : 38
    ctx.strokeStyle = 'rgba(44, 73, 104, 0.24)'
    ctx.lineWidth = 1.6
    ctx.strokeRect(inset, inset, canvasW - inset * 2, canvasH - inset * 2)

    // Perforated dot dividers between photo rows
    const uniqueRowBottoms = Array.from(
      new Set(slots.map((s) => Math.round(s.y + s.h))),
    ).sort((a, b) => a - b)
    ctx.fillStyle = 'rgba(130, 108, 82, 0.45)'
    for (let i = 0; i < uniqueRowBottoms.length - 1; i += 1) {
      const nextRowTop = slots
        .filter((s) => s.y > uniqueRowBottoms[i])
        .reduce((min, s) => Math.min(min, s.y), canvasH)
      const midY = (uniqueRowBottoms[i] + nextRowTop) / 2
      for (let x = groupX + 4; x <= groupX + groupW - 4; x += 18) {
        ctx.beginPath()
        ctx.arc(x, midY, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#2C4968'
    ctx.font = `600 ${isStrip ? 18 : 21}px "Manrope", sans-serif`
    ctx.fillText('PAR AVION  ·  AIR MAIL  ·  2026', canvasW / 2, headerH * 0.56)
  }

  // =========================================================================
  // 2. PHOTO SLOTS + OPTIONAL 35MM ANALOG FILM DATE STAMP
  // =========================================================================
  const slotRadius =
    frameKey === 'coquette-bouquet'
      ? 14
      : frameKey === 'spotify-2026'
        ? 8
        : frameKey === 'velvet-ribbon' || frameKey === 'cinema-caramel'
          ? 2
          : 4

  slots.forEach((slot, i) => {
    const img = slotImages[i]
    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius)
    ctx.clip()

    ctx.fillStyle =
      frameKey === 'velvet-ribbon'
        ? '#581018'
        : frameKey === 'spotify-2026'
          ? '#1F2127'
          : frameKey === 'coquette-bouquet'
            ? '#F9ECF0'
            : frameKey === 'giay-khen'
              ? '#F3E7CC'
              : '#DFD2BC'
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h)

    if (img) {
      try {
        ctx.filter = filterCss
      } catch {
        // Ignore if ctx.filter unavailable
      }
      drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h)
      ctx.filter = 'none'

      // Ultra-subtle warm analog film vignette for studio depth
      const vig = ctx.createRadialGradient(
        slot.x + slot.w / 2,
        slot.y + slot.h / 2,
        Math.min(slot.w, slot.h) * 0.35,
        slot.x + slot.w / 2,
        slot.y + slot.h / 2,
        Math.max(slot.w, slot.h) * 0.78,
      )
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, 'rgba(18, 12, 10, 0.16)')
      ctx.fillStyle = vig
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h)

      if (showFilmDateStamp) {
        drawAnalogDateBurn(ctx, slot, config.dateDots)
      }
    } else {
      ctx.fillStyle =
        frameKey === 'velvet-ribbon' || frameKey === 'spotify-2026'
          ? 'rgba(255, 255, 255, 0.5)'
          : 'rgba(102, 74, 68, 0.55)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `500 ${isStrip ? 22 : 24}px "Manrope", sans-serif`
      ctx.fillText(`0${i + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2 - 14)
      ctx.font = `300 ${isStrip ? 17 : 19}px "Manrope", sans-serif`
      ctx.fillText(
        'Chạm để thêm ảnh',
        slot.x + slot.w / 2,
        slot.y + slot.h / 2 + 18,
      )
    }
    ctx.restore()

    // Crisp hairline around photo cutout
    if (frameKey !== 'velvet-ribbon') {
      ctx.save()
      roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius)
      ctx.strokeStyle =
        frameKey === 'coquette-bouquet'
          ? 'rgba(223, 169, 184, 0.75)'
          : frameKey === 'giay-khen'
            ? 'rgba(196, 154, 69, 0.72)'
            : frameKey === 'spotify-2026'
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(68, 48, 36, 0.25)'
      ctx.lineWidth = frameKey === 'coquette-bouquet' || frameKey === 'giay-khen' ? 2.2 : 1.5
      ctx.stroke()
      ctx.restore()
    }
  })

  // =========================================================================
  // 3. OVERLAPPING TACTILE STICKERS & SIGNATURE FOOTERS
  // =========================================================================
  const footerCenterY = footerTopY + footerH / 2
  const isTwoCol = layoutKey === 'grid-2x2' || layoutKey === 'grid-2x3'

  if (frameKey === 'velvet-ribbon') {
    // DRAMATIC 3D VELVET BURGUNDY BOW BREAKING PAST THE TOP-RIGHT SCALLOPED CORNER!
    drawSticker(
      ctx,
      velvetBowImg,
      canvasW - (isStrip ? 132 : 196),
      isStrip ? 168 : 220,
      isStrip ? 226 : 316,
      19,
      0.34,
      24,
    )

    // Spaced luxury editorial serif footer on the burgundy velvet mat
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#FBF5EE'
    const footerLabel = cleanCaption
      ? cleanCaption.toUpperCase()
      : `${guestName.toUpperCase()}   ·   CLASS OF 2026`
    ctx.font = `400 ${isStrip ? 22 : 30}px "Newsreader", Georgia, serif`
    ctx.fillText(footerLabel, canvasW / 2, footerTopY + (isStrip ? 62 : 60))

    if (cleanCaption) {
      ctx.fillStyle = 'rgba(251, 245, 238, 0.72)'
      ctx.font = `italic 300 ${isStrip ? 19 : 23}px "Newsreader", Georgia, serif`
      ctx.fillText(guestName, canvasW / 2, footerTopY + (isStrip ? 100 : 102))
    }
  } else if (frameKey === 'coquette-bouquet') {
    // 1. Satin ribbon bow overlapping bottom-center lace crest
    drawSticker(
      ctx,
      satinBowImg,
      canvasW / 2,
      footerTopY + 12,
      isStrip ? 146 : 164,
      0,
      0.16,
      14,
    )

    // 2. Graduation Teddy Bear peeking over outer upper-right corner of first row
    const bearSlot = slots[isTwoCol ? 1 : 0]
    if (bearSlot) {
      const bw = isStrip ? 122 : 138
      drawSticker(
        ctx,
        bearImg,
        bearSlot.x + bearSlot.w - bw * 0.2,
        bearSlot.y + bearSlot.h - bw * 0.22,
        bw,
        -6,
        0.18,
        14,
      )
    }

    // 3. Dainty Tulip & Blush Rose Bouquet nestled at bottom-left footer corner
    drawSticker(
      ctx,
      bouquetImg,
      isStrip ? 116 : 168,
      canvasH - (isStrip ? 118 : 114),
      isStrip ? 126 : 154,
      -10,
      0.16,
      14,
    )

    // 4. Coquette Ribbon Heart & Pearl Sparkles floating at bottom-right footer corner
    drawSticker(
      ctx,
      heartRibbonImg,
      canvasW - (isStrip ? 108 : 158),
      canvasH - (isStrip ? 110 : 108),
      isStrip ? 104 : 124,
      8,
      0.12,
      10,
    )

    const textStartY = footerTopY + (isStrip ? 174 : 162)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#B06176'
    ctx.font = `400 ${isStrip ? 68 : 76}px "Great Vibes", cursive`
    ctx.fillText(config.scriptTitle, canvasW / 2, textStartY)

    ctx.fillStyle = '#4A3138'
    ctx.font = `italic 400 ${isStrip ? 26 : 29}px "Newsreader", Georgia, serif`
    ctx.fillText(cleanCaption || guestName, canvasW / 2, textStartY + 52)

    ctx.fillStyle = '#9D6B78'
    ctx.font = `500 ${isStrip ? 16 : 18}px "Manrope", sans-serif`
    ctx.fillText(
      cleanCaption ? `${guestName}  ·  ${config.dateDots}` : config.dateDots,
      canvasW / 2,
      textStartY + 86,
    )
  } else if (frameKey === 'giay-khen') {
    // Red circular rubber seal stamped slightly crooked on bottom-left (no postal waves)
    drawCircularPostmark(
      ctx,
      isStrip ? 166 : 248,
      footerCenterY + 6,
      isStrip ? 56 : 66,
      '★ TỐT NGHIỆP ★',
      '2026',
      'ĐÃ CHỨNG NHẬN',
      'rgba(168, 36, 38, 0.84)',
      -12,
      false,
    )

    // Cute graduation teddy bear peeking near the top-right photo corner
    const bearSlot = slots[isTwoCol ? 1 : 0]
    if (bearSlot) {
      drawSticker(
        ctx,
        bearImg,
        bearSlot.x + bearSlot.w - 18,
        bearSlot.y + bearSlot.h - 24,
        isStrip ? 116 : 134,
        -6,
        0.16,
        12,
      )
    }

    // Right signature block
    const sigX = canvasW - (isStrip ? 210 : 320)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#5C4332'
    ctx.font = `italic 400 ${isStrip ? 18 : 21}px "Newsreader", Georgia, serif`
    ctx.fillText(config.dateDisplay, sigX, footerCenterY - 48)

    ctx.fillStyle = '#3B2820'
    ctx.font = `600 ${isStrip ? 16 : 18}px "Manrope", sans-serif`
    ctx.fillText('TÂN CỬ NHÂN KÝ TÊN', sigX, footerCenterY - 16)

    ctx.fillStyle = '#9E2A2B'
    ctx.font = `400 ${isStrip ? 48 : 56}px "Great Vibes", cursive`
    ctx.fillText(config.graduateName.replace(/[[\]]/g, ''), sigX, footerCenterY + 34)
  } else if (frameKey === 'spotify-2026') {
    // Full Authentic Spotify Now Playing Player Deck synced with live background music!
    const padX = groupX
    const deckW = groupW
    const titleY = footerTopY + 52
    const activeSpotifyTitle =
      spotifyTrackTitle.trim() || cleanCaption || 'Thanh Xuân Rực Rỡ'

    // Track title + green heart (clamp long titles gracefully so heart never overlaps)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `700 ${isStrip ? 28 : 34}px "Manrope", sans-serif`
    ctx.fillText(activeSpotifyTitle, padX, titleY, deckW - 64)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)'
    ctx.font = `400 ${isStrip ? 19 : 23}px "Manrope", sans-serif`
    const artistLine = cleanCaption && spotifyTrackTitle.trim()
      ? `${cleanCaption}  ·  ${config.graduateName.replace(/[[\]]/g, '')} ft. ${guestName}`
      : `${config.graduateName.replace(/[[\]]/g, '')}  ft.  ${guestName}`
    ctx.fillText(artistLine, padX, titleY + (isStrip ? 34 : 40), deckW - 54)

    drawHeartIcon(
      ctx,
      padX + deckW - 18,
      titleY + 12,
      isStrip ? 28 : 34,
      '#1DB954',
    )

    // Progress scrubber bar synced with track duration (falls back to 20:22 — 20:26)
    const barY = titleY + (isStrip ? 84 : 90)
    const barH = 6
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
    roundedRectPath(ctx, padX, barY, deckW, barH, 3)
    ctx.fill()

    const fillRatio = 0.72
    const fillW = deckW * fillRatio
    ctx.fillStyle = '#FFFFFF'
    roundedRectPath(ctx, padX, barY, fillW, barH, 3)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(padX + fillW, barY + barH / 2, 8.5, 0, Math.PI * 2)
    ctx.fill()

    let leftTime = '20:22'
    let rightTime = '20:26'
    const durMatch = spotifyTrackDuration.trim().match(/^(\d{1,2}):(\d{2})$/)
    if (durMatch) {
      const totalSec =
        Number.parseInt(durMatch[1], 10) * 60 + Number.parseInt(durMatch[2], 10)
      if (totalSec > 0) {
        const elapsed = Math.round(totalSec * fillRatio)
        const em = Math.floor(elapsed / 60)
        const es = elapsed % 60
        leftTime = `${String(em).padStart(2, '0')}:${String(es).padStart(2, '0')}`
        rightTime = spotifyTrackDuration.trim()
      }
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)'
    ctx.font = `500 ${isStrip ? 16 : 18}px "Manrope", sans-serif`
    ctx.textAlign = 'left'
    ctx.fillText(leftTime, padX, barY + 26)
    ctx.textAlign = 'right'
    ctx.fillText(rightTime, padX + deckW, barY + 26)

    // Playback transport controls
    drawSpotifyControls(
      ctx,
      canvasW / 2,
      barY + (isStrip ? 86 : 82),
      Math.min(deckW * 0.82, 520),
    )

    // Spotify Scannable Audio Waveform Code at bottom
    drawSpotifyCode(
      ctx,
      canvasW / 2,
      canvasH - (isStrip ? 56 : 52),
      Math.min(deckW * 0.72, 420),
      isStrip ? 42 : 46,
    )
  } else if (frameKey === 'cinema-caramel') {
    // Mini camera in top-right cinema stub
    drawSticker(
      ctx,
      camImg,
      canvasW - (isStrip ? 124 : 186),
      isStrip ? 124 : 138,
      isStrip ? 84 : 112,
      -4,
      0.12,
      8,
    )

    // Cute scalloped paper tag ("the cutest!" / "so proud!") overlapping photo 1 left edge!
    const firstSlot = slots[0]
    if (firstSlot) {
      drawCutePaperTag(
        ctx,
        firstSlot.x + 12,
        firstSlot.y + (isStrip ? 42 : 52),
        isStrip ? 64 : 78,
        isStrip ? 44 : 52,
        'so',
        'proud!',
        -12,
      )
    }

    // Graduation Cap peeking on bottom-right corner
    const lastSlot = slots[slots.length - 1]
    if (lastSlot) {
      drawSticker(
        ctx,
        capImg,
        lastSlot.x + lastSlot.w - 22,
        lastSlot.y + lastSlot.h - 14,
        isStrip ? 116 : 138,
        10,
        0.24,
        14,
      )
    }

    // Compact bottom ticket line
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#4A2F24'
    ctx.font = `600 ${isStrip ? 16 : 20}px "Manrope", sans-serif`
    ctx.fillText(
      `ADMIT ONE  ·  ${config.university.toUpperCase()}`,
      canvasW / 2,
      footerTopY + (isStrip ? 36 : 34),
    )
  } else {
    // Airmail Saigon Postcard: Stamp + Circular Ink Postmark + Hand-Brushed Red Wish + Scannable QR!
    const stampCx = canvasW - (isStrip ? 96 : 132)
    const stampCy = groupY + 34
    drawSticker(ctx, stampImg, stampCx, stampCy, isStrip ? 104 : 124, 7, 0.2, 12)
    drawCircularPostmark(
      ctx,
      stampCx - (isStrip ? 38 : 48),
      stampCy + (isStrip ? 30 : 38),
      isStrip ? 44 : 52,
      'SAIGON',
      '2026',
      'GRAD DAY',
      'rgba(44, 73, 104, 0.65)',
      -10,
    )

    // Hand-brushed red postcard greeting right below photos
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#A9383C'
    ctx.font = `italic 500 ${isStrip ? 34 : 42}px "Newsreader", Georgia, serif`
    ctx.fillText(
      cleanCaption || 'Hope everything goes your way!',
      canvasW / 2,
      footerTopY + (isStrip ? 56 : 52),
    )

    // Real scannable QR code + PHOTO DATE block
    const qrSize = isStrip ? 116 : 130
    const qrX = isStrip ? 64 : 112
    const qrY = canvasH - qrSize - (isStrip ? 62 : 58)
    if (qrImg) {
      ctx.save()
      ctx.strokeStyle = 'rgba(44, 73, 104, 0.35)'
      ctx.lineWidth = 2
      ctx.strokeRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12)
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize)
      ctx.restore()
    }

    const tx = qrX + qrSize + (isStrip ? 26 : 38)
    const ty = qrY + qrSize / 2
    ctx.textAlign = 'left'
    ctx.fillStyle = '#2C4968'
    ctx.font = `700 ${isStrip ? 38 : 48}px "Manrope", sans-serif`
    ctx.fillText('PHOTO DATE', tx, ty - 28)

    ctx.fillStyle = '#A9383C'
    ctx.font = `italic 400 ${isStrip ? 26 : 31}px "Newsreader", Georgia, serif`
    ctx.fillText(guestName, tx, ty + 14)

    ctx.fillStyle = '#5E5142'
    ctx.font = `500 ${isStrip ? 17 : 20}px "Manrope", sans-serif`
    ctx.fillText(config.dateDots, tx, ty + 48)

    if (!isStrip) {
      drawSticker(ctx, camImg, canvasW - 148, ty + 4, 126, 6, 0.14, 10)
    }
  }

  ctx.restore()
}
