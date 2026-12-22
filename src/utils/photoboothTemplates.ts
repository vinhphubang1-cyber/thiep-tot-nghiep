import QRCode from 'qrcode'
import type { InvitationConfig } from '../lib/invitationConfig'

export type PhotoboothLayoutKey =
  | 'strip-4'
  | 'grid-2x2'
  | 'strip-3'
  | 'big-2'
  | 'grid-2x3'

export type PhotoboothFrameKey =
  | 'coquette-bear'
  | 'airmail-date'
  | 'gingham-sky'
  | 'velvet-ticket'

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
  /** Preview max display width in px inside the 430px artboard */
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
  /** Bounding box of all photo slots combined */
  groupX: number
  groupY: number
  groupW: number
  groupH: number
  headerCenterY: number
  footerTopY: number
  footerH: number
}

export const PHOTOBOOTH_LAYOUTS: PhotoboothLayoutSpec[] = [
  {
    key: 'strip-4',
    label: '4-Cut Dọc',
    sublabel: '2×6" · 4 ảnh',
    cols: 1,
    rows: 4,
    count: 4,
    canvasW: 760,
    canvasH: 2280,
    previewMaxWidth: 232,
  },
  {
    key: 'grid-2x2',
    label: 'Lưới 2×2',
    sublabel: '4×6" · 4 ảnh',
    cols: 2,
    rows: 2,
    count: 4,
    canvasW: 1200,
    canvasH: 1800,
    previewMaxWidth: 326,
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
    previewMaxWidth: 236,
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
    previewMaxWidth: 316,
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
    previewMaxWidth: 326,
  },
]

export const PHOTOBOOTH_FRAMES: PhotoboothFrameSpec[] = [
  {
    key: 'coquette-bear',
    label: 'Ruy Băng & Gấu',
    tagline: 'Ren kem & nơ coquette',
    swatchBg: '#FBEAF0',
    swatchAccent: '#D999A8',
    isDark: false,
  },
  {
    key: 'airmail-date',
    label: 'Bưu Thiệp Cổ Điển',
    tagline: 'Tem thư & mã QR',
    swatchBg: '#EFE6D4',
    swatchAccent: '#A9373B',
    isDark: false,
  },
  {
    key: 'gingham-sky',
    label: 'Caro Xanh Kem',
    tagline: 'Pastel kẻ ô Hàn Quốc',
    swatchBg: '#DCE8F8',
    swatchAccent: '#7C9EC7',
    isDark: false,
  },
  {
    key: 'velvet-ticket',
    label: 'Vé Rượu Vang',
    tagline: 'Cuống vé Special Day',
    swatchBg: '#5B1C24',
    swatchAccent: '#E8D9BF',
    isDark: true,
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
    cssFilter: 'brightness(1.06) contrast(1.02) saturate(1.08) sepia(0.08)',
  },
  {
    key: 'studio',
    label: 'Sáng Trong',
    cssFilter: 'brightness(1.05) contrast(1.03) saturate(0.95)',
  },
  {
    key: 'bw',
    label: 'Đen Trắng',
    cssFilter: 'grayscale(1) contrast(1.14) brightness(1.02)',
  },
]

export function getLayoutSpec(key: PhotoboothLayoutKey): PhotoboothLayoutSpec {
  return PHOTOBOOTH_LAYOUTS.find((l) => l.key === key) ?? PHOTOBOOTH_LAYOUTS[0]
}

export function getLayoutGeometry(key: PhotoboothLayoutKey): LayoutGeometry {
  const spec = getLayoutSpec(key)
  const { canvasW, canvasH, cols, rows } = spec
  const isStrip = cols === 1 && rows >= 3

  const outerPadX = isStrip ? 62 : 78
  const headerH = isStrip ? 104 : 118
  const footerH = isStrip ? 344 : 316
  const gapX = cols > 1 ? 26 : 0
  const gapY = isStrip ? 26 : rows === 3 ? 22 : 28

  const availW = canvasW - outerPadX * 2
  const availH = canvasH - headerH - footerH

  let slotW = (availW - gapX * (cols - 1)) / cols
  let slotH = (availH - gapY * (rows - 1)) / rows

  // Keep pleasing photographic ratios per standard layout
  const targetRatio =
    key === 'grid-2x2' ? 0.88 : key === 'big-2' ? 1.48 : key === 'grid-2x3' ? 1.2 : 1.33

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
    headerCenterY: groupY * 0.56,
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
    width: 200,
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
  dropShadow = true,
) {
  if (!img || img.naturalWidth === 0) return
  const targetH = (targetW * img.naturalHeight) / img.naturalWidth
  ctx.save()
  ctx.translate(cx, cy)
  if (rotateDeg !== 0) {
    ctx.rotate((rotateDeg * Math.PI) / 180)
  }
  if (dropShadow) {
    ctx.shadowColor = 'rgba(58, 38, 42, 0.14)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5
  }
  ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH)
  ctx.restore()
}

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
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 2.4

  // Fill center rectangle cleanly first
  roundedRectPath(ctx, x, y, w, h, 14)
  ctx.fill()

  // Draw overlapping semi-circular cream lace scallops around all 4 sides
  const step = scallopR * 1.65
  const topCount = Math.max(4, Math.round(w / step))
  const sideCount = Math.max(6, Math.round(h / step))
  const stepX = w / topCount
  const stepY = h / sideCount

  const drawBump = (cx: number, cy: number) => {
    ctx.beginPath()
    ctx.arc(cx, cy, scallopR, 0, Math.PI * 2)
    ctx.fill()
  }

  for (let i = 0; i <= topCount; i += 1) {
    drawBump(x + i * stepX, y)
    drawBump(x + i * stepX, y + h)
  }
  for (let j = 0; j <= sideCount; j += 1) {
    drawBump(x, y + j * stepY)
    drawBump(x + w, y + j * stepY)
  }

  // Subtle stitched dusty-rose lace contour & eyelet pearls inside the scalloped trim
  ctx.save()
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 1.8
  ctx.setLineDash([5, 5])
  roundedRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 10)
  ctx.stroke()
  ctx.restore()

  // Tiny scalloped outer stroke arcs for authentic crisp lace outline
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 1.8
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

  // Tiny eyelet dots at every second scallop
  ctx.fillStyle = strokeColor
  for (let i = 1; i < topCount; i += 2) {
    ctx.beginPath()
    ctx.arc(x + i * stepX, y - scallopR * 0.35, 2.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + i * stepX, y + h + scallopR * 0.35, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let j = 1; j < sideCount; j += 2) {
    ctx.beginPath()
    ctx.arc(x - scallopR * 0.35, y + j * stepY, 2.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + w + scallopR * 0.35, y + j * stepY, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawAirmailBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  thickness: number,
) {
  ctx.save()
  // Clip exclusively to the outer perimeter ring
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.rect(thickness, thickness, w - thickness * 2, h - thickness * 2)
  ctx.clip('evenodd')

  ctx.fillStyle = '#EFE6D4'
  ctx.fillRect(0, 0, w, h)

  const stripeW = 24
  const gap = 16
  const period = (stripeW + gap) * 2
  ctx.translate(w / 2, h / 2)
  ctx.rotate((-38 * Math.PI) / 180)
  const diag = Math.hypot(w, h) * 1.15
  let idx = 0
  for (let x = -diag; x < diag; x += stripeW + gap) {
    ctx.fillStyle = idx % 2 === 0 ? '#A63A3E' : '#2C4968'
    ctx.fillRect(x, -diag, stripeW, diag * 2)
    idx += 1
  }
  void period
  ctx.restore()
}

function drawGinghamBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  ctx.save()
  ctx.fillStyle = '#F7FAFF'
  ctx.fillRect(0, 0, w, h)

  const cell = 38
  ctx.fillStyle = 'rgba(182, 208, 240, 0.38)'
  for (let x = 0; x < w; x += cell * 2) {
    ctx.fillRect(x, 0, cell, h)
  }
  ctx.fillStyle = 'rgba(182, 208, 240, 0.32)'
  for (let y = 0; y < h; y += cell * 2) {
    ctx.fillRect(0, y, w, cell)
  }
  // Fine woven grid highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1
  for (let x = cell; x < w; x += cell * 2) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  ctx.restore()
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  color: string,
) {
  const innerR = outerR * 0.36
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = (i * Math.PI) / 4 - Math.PI / 2
    const px = cx + Math.cos(angle) * r
    const py = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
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

function drawSubtlePaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.035,
) {
  ctx.save()
  // Deterministic lightweight paper fiber speckles (no random flicker on redraw)
  let seed = 1337
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  ctx.fillStyle = `rgba(90, 70, 52, ${alpha})`
  for (let i = 0; i < 420; i += 1) {
    const px = next() * w
    const py = next() * h
    const r = 0.8 + next() * 1.4
    ctx.fillRect(px, py, r, r)
  }
  ctx.restore()
}

export interface RenderPhotoboothParams {
  canvas: HTMLCanvasElement
  layoutKey: PhotoboothLayoutKey
  frameKey: PhotoboothFrameKey
  filterCss: string
  photos: (string | null)[]
  guestName: string
  config: InvitationConfig
  qrTargetUrl: string
  /** Scale factor (e.g. 0.5 for fast live Retina preview, 1.0 for full 300-DPI PNG download) */
  renderScale?: number
  /** Optional cancellation guard to prevent stale async draws when user switches frames rapidly */
  isCancelled?: () => boolean
}

/**
 * Unified WYSIWYG photobooth canvas renderer: powers BOTH the live interactive preview
 * and the high-resolution downloadable PNG so every lace scallop, sticker overlap,
 * airmail border, QR code, and filter matches 100% pixel-for-pixel.
 */
export async function renderPhotoboothToCanvas({
  canvas,
  layoutKey,
  frameKey,
  filterCss,
  photos,
  guestName,
  config,
  qrTargetUrl,
  renderScale = 1,
  isCancelled,
}: RenderPhotoboothParams): Promise<void> {
  const geo = getLayoutGeometry(layoutKey)
  const { canvasW, canvasH, slots, groupX, groupY, groupW, groupH, footerTopY, footerH } = geo
  const isStrip = layoutKey === 'strip-4' || layoutKey === 'strip-3'

  // Preload all needed assets in parallel BEFORE mutating canvas dimensions
  const slotPhotosPromise = Promise.all(
    slots.map((slot) =>
      photos[slot.index] ? loadCachedImage(photos[slot.index]!) : Promise.resolve(null),
    ),
  )

  const [slotImages, bearImg, bowImg, camImg, capImg, stampImg, qrImg] =
    await Promise.all([
      slotPhotosPromise,
      frameKey === 'coquette-bear' || frameKey === 'gingham-sky'
        ? loadCachedImage('/assets/stickers/booth-bear.png')
        : Promise.resolve(null),
      frameKey === 'coquette-bear'
        ? loadCachedImage('/assets/stickers/booth-bow.png')
        : Promise.resolve(null),
      frameKey === 'coquette-bear' || frameKey === 'airmail-date'
        ? loadCachedImage('/assets/stickers/booth-camera.png')
        : Promise.resolve(null),
      frameKey === 'gingham-sky' || frameKey === 'velvet-ticket'
        ? loadCachedImage('/assets/stickers/booth-cap.png')
        : Promise.resolve(null),
      frameKey === 'airmail-date'
        ? loadCachedImage('/assets/stickers/booth-stamp.png')
        : Promise.resolve(null),
      frameKey === 'airmail-date'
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

  // ---------- 1. FRAME BACKDROP & OUTER ORNAMENTATION ----------
  if (frameKey === 'coquette-bear') {
    // Soft pastel ballet blush outer paper
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasH)
    bgGrad.addColorStop(0, '#FDF0F3')
    bgGrad.addColorStop(0.5, '#FCEAF0')
    bgGrad.addColorStop(1, '#FAE4EC')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, canvasW, canvasH)

    // Delicate pastel dot pattern in outer pink margin
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
    for (let y = 26; y < canvasH; y += 44) {
      for (let x = 22; x < canvasW; x += 44) {
        const offsetX = Math.floor(y / 44) % 2 === 0 ? 0 : 22
        ctx.beginPath()
        ctx.arc(x + offsetX, y, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Cream ruffled scalloped lace panel framing all photo slots (Pinterest Coquette signature!)
    const lacePadX = isStrip ? 22 : 28
    const lacePadY = isStrip ? 22 : 26
    drawScallopedLaceRect(
      ctx,
      groupX - lacePadX,
      groupY - lacePadY,
      groupW + lacePadX * 2,
      groupH + lacePadY * 2,
      isStrip ? 14 : 16,
      '#FFFDF9',
      '#E2B0BE',
    )
  } else if (frameKey === 'airmail-date') {
    ctx.fillStyle = '#EFE6D4'
    ctx.fillRect(0, 0, canvasW, canvasH)
    drawSubtlePaperGrain(ctx, canvasW, canvasH, 0.05)

    // Diagonal classic airmail stripes along perimeter
    drawAirmailBorder(ctx, canvasW, canvasH, isStrip ? 18 : 22)

    // Subtle vintage inner keyline
    const inset = isStrip ? 30 : 36
    ctx.strokeStyle = 'rgba(44, 73, 104, 0.22)'
    ctx.lineWidth = 1.6
    ctx.strokeRect(inset, inset, canvasW - inset * 2, canvasH - inset * 2)

    // Perforated postage dot rows between photo rows
    const uniqueRowBottoms = Array.from(
      new Set(slots.map((s) => Math.round(s.y + s.h))),
    ).sort((a, b) => a - b)
    ctx.fillStyle = 'rgba(136, 114, 88, 0.45)'
    for (let i = 0; i < uniqueRowBottoms.length - 1; i += 1) {
      const nextRowTop = slots
        .filter((s) => s.y > uniqueRowBottoms[i])
        .reduce((min, s) => Math.min(min, s.y), canvasH)
      const midY = (uniqueRowBottoms[i] + nextRowTop) / 2
      for (let x = groupX + 4; x <= groupX + groupW - 4; x += 18) {
        ctx.beginPath()
        ctx.arc(x, midY, 3.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  } else if (frameKey === 'gingham-sky') {
    drawGinghamBackground(ctx, canvasW, canvasH)

    // Crisp cream-white matte backing card behind photo grid
    const pad = isStrip ? 18 : 24
    ctx.save()
    ctx.shadowColor = 'rgba(54, 78, 115, 0.1)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 6
    ctx.fillStyle = '#FFFFFF'
    roundedRectPath(ctx, groupX - pad, groupY - pad, groupW + pad * 2, groupH + pad * 2, 16)
    ctx.fill()
    ctx.restore()
  } else {
    // Velvet Burgundy Ticket Stub ("Special Day" Pinterest pin inspiration)
    const wineGrad = ctx.createLinearGradient(0, 0, 0, canvasH)
    wineGrad.addColorStop(0, '#621F28')
    wineGrad.addColorStop(0.55, '#541820')
    wineGrad.addColorStop(1, '#461219')
    ctx.fillStyle = wineGrad
    ctx.fillRect(0, 0, canvasW, canvasH)

    // Fine double champagne hairline ticket frame
    const m1 = isStrip ? 20 : 28
    const m2 = m1 + 8
    ctx.strokeStyle = 'rgba(232, 217, 191, 0.42)'
    ctx.lineWidth = 2
    ctx.strokeRect(m1, m1, canvasW - m1 * 2, canvasH - m1 * 2)
    ctx.strokeStyle = 'rgba(232, 217, 191, 0.2)'
    ctx.lineWidth = 1.2
    ctx.strokeRect(m2, m2, canvasW - m2 * 2, canvasH - m2 * 2)

    // Dashed perforation tear-line separating photos from ticket stub footer
    const tearY = footerTopY + (isStrip ? 26 : 24)
    ctx.save()
    ctx.strokeStyle = 'rgba(232, 217, 191, 0.45)'
    ctx.lineWidth = 2
    ctx.setLineDash([10, 8])
    ctx.beginPath()
    ctx.moveTo(m2 + 12, tearY)
    ctx.lineTo(canvasW - m2 - 12, tearY)
    ctx.stroke()
    ctx.restore()

    // True transparent semi-circular ticket stub side punches & subtle corner notches
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    const punchR = isStrip ? 18 : 22
    ctx.beginPath()
    ctx.arc(0, tearY, punchR, 0, Math.PI * 2)
    ctx.arc(canvasW, tearY, punchR, 0, Math.PI * 2)
    ctx.fill()
    const cornerR = isStrip ? 14 : 18
    ctx.beginPath()
    ctx.arc(0, 0, cornerR, 0, Math.PI * 2)
    ctx.arc(canvasW, 0, cornerR, 0, Math.PI * 2)
    ctx.arc(0, canvasH, cornerR, 0, Math.PI * 2)
    ctx.arc(canvasW, canvasH, cornerR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // ---------- 2. TOP EDITORIAL HEADER ----------
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (frameKey === 'coquette-bear') {
    ctx.fillStyle = '#9F6474'
    ctx.font = `500 ${isStrip ? 19 : 22}px "Manrope", sans-serif`
    ctx.fillText('CLASS OF 2026  ·  GRADUATION DAY', canvasW / 2, geo.headerCenterY)
  } else if (frameKey === 'airmail-date') {
    ctx.fillStyle = '#2C4968'
    ctx.font = `600 ${isStrip ? 19 : 22}px "Manrope", sans-serif`
    ctx.fillText('AIR MAIL  ·  CLASS OF 2026', canvasW / 2, geo.headerCenterY)
  } else if (frameKey === 'gingham-sky') {
    ctx.fillStyle = '#4A678C'
    ctx.font = `600 ${isStrip ? 19 : 22}px "Manrope", sans-serif`
    ctx.fillText('GRADUATION BOOTH  ·  2026', canvasW / 2, geo.headerCenterY)
  } else {
    ctx.fillStyle = '#E8D9BF'
    ctx.font = `500 ${isStrip ? 19 : 22}px "Manrope", sans-serif`
    ctx.fillText('ADMIT ONE  ·  CLASS OF 2026', canvasW / 2, geo.headerCenterY)
  }

  // ---------- 3. PHOTO SLOTS ----------
  const slotRadius =
    frameKey === 'coquette-bear'
      ? 14
      : frameKey === 'gingham-sky'
        ? 12
        : frameKey === 'airmail-date'
          ? 4
          : 6

  slots.forEach((slot, i) => {
    const img = slotImages[i]
    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius)
    ctx.clip()

    // Empty slot soft surface
    ctx.fillStyle =
      frameKey === 'velvet-ticket'
        ? '#390F15'
        : frameKey === 'coquette-bear'
          ? '#F9EEF1'
          : frameKey === 'gingham-sky'
            ? '#EEF4FC'
            : '#E4D8C3'
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h)

    if (img) {
      try {
        ctx.filter = filterCss
      } catch {
        // Fallback safely if browser ignores ctx.filter
      }
      drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h)
      ctx.filter = 'none'
    } else {
      ctx.fillStyle =
        frameKey === 'velvet-ticket'
          ? 'rgba(232, 217, 191, 0.55)'
          : frameKey === 'coquette-bear'
            ? 'rgba(159, 100, 116, 0.55)'
            : frameKey === 'gingham-sky'
              ? 'rgba(74, 103, 140, 0.5)'
              : 'rgba(84, 68, 52, 0.5)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `500 ${isStrip ? 22 : 24}px "Manrope", sans-serif`
      ctx.fillText(`0${i + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2 - 14)
      ctx.font = `300 ${isStrip ? 18 : 20}px "Manrope", sans-serif`
      ctx.fillText(
        'Chạm để thêm ảnh',
        slot.x + slot.w / 2,
        slot.y + slot.h / 2 + 18,
      )
    }
    ctx.restore()

    // Crisp inner border around each photo cutout
    ctx.save()
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius)
    ctx.strokeStyle =
      frameKey === 'coquette-bear'
        ? 'rgba(226, 176, 190, 0.7)'
        : frameKey === 'velvet-ticket'
          ? 'rgba(232, 217, 191, 0.38)'
          : frameKey === 'airmail-date'
            ? 'rgba(44, 73, 104, 0.25)'
            : 'rgba(140, 173, 214, 0.45)'
    ctx.lineWidth = frameKey === 'coquette-bear' ? 2.2 : 1.6
    ctx.stroke()
    ctx.restore()
  })

  // ---------- 4. HAND-ILLUSTRATED STICKERS & FOOTER BRANDING ----------
  const footerCenterY = footerTopY + footerH / 2

  if (frameKey === 'coquette-bear') {
    // Signature Coquette Satin Ribbon Bow overlapping bottom-center edge of lace frame
    const bowW = isStrip ? 146 : 162
    drawSticker(ctx, bowImg, canvasW / 2, footerTopY + 12, bowW, 0, true)

    // Adorable Graduation Teddy Bear peeking playfully over outer top-right photo corner
    const isTwoCol = layoutKey === 'grid-2x2' || layoutKey === 'grid-2x3'
    const peekSlot = slots[isTwoCol ? 1 : 0]
    if (peekSlot) {
      const bearW = isStrip ? 124 : 138
      drawSticker(
        ctx,
        bearImg,
        peekSlot.x + peekSlot.w - bearW * 0.24,
        peekSlot.y + peekSlot.h - bearW * 0.22,
        bearW,
        -6,
        true,
      )
    }

    // Dainty Vintage 35mm Camera sticker in bottom-left footer margin
    drawSticker(
      ctx,
      camImg,
      isStrip ? 116 : 172,
      canvasH - 96,
      isStrip ? 92 : 112,
      -8,
      false,
    )

    // Tiny blush sparkles flanking the header
    drawFourPointStar(ctx, groupX + 18, geo.headerCenterY, 10, '#DFA4B4')
    drawFourPointStar(ctx, groupX + groupW - 18, geo.headerCenterY, 10, '#DFA4B4')

    // Flowing Calligraphy & Guest Name Footer
    const textStartY = footerTopY + (isStrip ? 186 : 172)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#B06A7C'
    ctx.font = `400 ${isStrip ? 70 : 76}px "Great Vibes", cursive`
    ctx.fillText(config.scriptTitle, canvasW / 2, textStartY)

    ctx.fillStyle = '#4A333A'
    ctx.font = `italic 400 ${isStrip ? 27 : 29}px "Newsreader", Georgia, serif`
    ctx.fillText(guestName, canvasW / 2, textStartY + 52)

    ctx.fillStyle = '#9D6E7B'
    ctx.font = `500 ${isStrip ? 17 : 18}px "Manrope", sans-serif`
    ctx.fillText(config.dateDots, canvasW / 2, textStartY + 86)
  } else if (frameKey === 'airmail-date') {
    // Vintage Postage Stamp tilted gently near top-right corner
    drawSticker(
      ctx,
      stampImg,
      canvasW - (isStrip ? 96 : 122),
      groupY + 34,
      isStrip ? 104 : 122,
      7,
      true,
    )

    // Left / Center Vintage "PHOTO DATE" Stamp Footer + Real Scannable Mini QR Code
    const qrSize = isStrip ? 124 : 132
    const qrX = isStrip ? 64 : 108
    const qrY = footerCenterY - qrSize / 2 + 8

    if (qrImg) {
      ctx.save()
      ctx.strokeStyle = 'rgba(44, 73, 104, 0.35)'
      ctx.lineWidth = 2
      ctx.strokeRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12)
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize)
      ctx.restore()
    }

    const textX = qrX + qrSize + (isStrip ? 28 : 42)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#2C4968'
    ctx.font = `700 ${isStrip ? 42 : 52}px "Manrope", sans-serif`
    ctx.fillText('PHOTO DATE', textX, footerCenterY - 26)

    ctx.fillStyle = '#A63A3E'
    ctx.font = `italic 400 ${isStrip ? 28 : 32}px "Newsreader", Georgia, serif`
    ctx.fillText(guestName, textX, footerCenterY + 22)

    ctx.fillStyle = '#5E5142'
    ctx.font = `500 ${isStrip ? 18 : 21}px "Manrope", sans-serif`
    ctx.fillText(
      `${config.dateDots}  ·  ${config.vietnameseTitle.toUpperCase()}`,
      textX,
      footerCenterY + 58,
    )

    // Small vintage camera sticker on far right on wide 4x6 layouts
    if (!isStrip) {
      drawSticker(ctx, camImg, canvasW - 148, footerCenterY + 6, 126, 6, false)
    }
  } else if (frameKey === 'gingham-sky') {
    // Scattered pastel pink & champagne stars along the gingham perimeter
    const starCoords: [number, number, number, string][] = [
      [54, geo.headerCenterY, 13, '#EA9AB2'],
      [canvasW - 54, geo.headerCenterY, 13, '#EA9AB2'],
      [34, groupY + groupH * 0.28, 11, '#D8B46C'],
      [canvasW - 34, groupY + groupH * 0.56, 11, '#EA9AB2'],
      [42, groupY + groupH * 0.84, 12, '#EA9AB2'],
      [canvasW - 42, footerTopY + 58, 12, '#D8B46C'],
    ]
    starCoords.forEach(([sx, sy, sr, col]) => drawFourPointStar(ctx, sx, sy, sr, col))

    // Cute Graduation Cap tilted at top-left corner of first frame
    const firstSlot = slots[0]
    if (firstSlot) {
      drawSticker(
        ctx,
        capImg,
        firstSlot.x + 42,
        firstSlot.y + 8,
        isStrip ? 112 : 130,
        -14,
        true,
      )
    }

    // Graduation Teddy Bear sitting snugly in the bottom-right corner of the footer
    drawSticker(
      ctx,
      bearImg,
      canvasW - (isStrip ? 114 : 162),
      footerCenterY + 8,
      isStrip ? 128 : 148,
      5,
      true,
    )

    // Clean Korean Boutique Footer
    const textCenterX = isStrip ? canvasW * 0.41 : canvasW * 0.44
    ctx.textAlign = 'center'
    ctx.fillStyle = '#3B587E'
    ctx.font = `400 ${isStrip ? 68 : 78}px "Great Vibes", cursive`
    ctx.fillText(config.scriptTitle, textCenterX, footerCenterY - 22)

    ctx.fillStyle = '#2B3A4E'
    ctx.font = `italic 400 ${isStrip ? 26 : 30}px "Newsreader", Georgia, serif`
    ctx.fillText(guestName, textCenterX, footerCenterY + 34)

    ctx.fillStyle = '#6E88AA'
    ctx.font = `500 ${isStrip ? 17 : 19}px "Manrope", sans-serif`
    ctx.fillText(
      `${config.dateDots}  ·  CLASS OF 2026`,
      textCenterX,
      footerCenterY + 70,
    )
  } else {
    // Velvet Wine Ticket Stub Footer ("Special Day")
    const stubMidY = footerTopY + 34 + (footerH - 34) / 2

    // Graduation cap sticker near top-right corner of last photo / stub
    drawSticker(
      ctx,
      capImg,
      canvasW - (isStrip ? 102 : 138),
      footerTopY - 8,
      isStrip ? 110 : 128,
      12,
      true,
    )

    ctx.textAlign = 'center'
    ctx.fillStyle = '#E8D9BF'
    ctx.font = `400 ${isStrip ? 68 : 76}px "Great Vibes", cursive`
    ctx.fillText('Special Day', canvasW / 2, stubMidY - 46)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = `italic 300 ${isStrip ? 27 : 30}px "Newsreader", Georgia, serif`
    ctx.fillText(guestName, canvasW / 2, stubMidY + 6)

    ctx.fillStyle = 'rgba(232, 217, 191, 0.78)'
    ctx.font = `500 ${isStrip ? 16 : 18}px "Manrope", sans-serif`
    ctx.fillText(
      `${config.dateDots}  ·  ${config.venueName.toUpperCase()}`,
      canvasW / 2,
      stubMidY + 42,
    )

    // Authentic miniature ticket barcode at bottom of stub
    const barW = isStrip ? 240 : 310
    drawMiniBarcode(
      ctx,
      (canvasW - barW) / 2,
      stubMidY + 66,
      barW,
      isStrip ? 32 : 34,
      'rgba(232, 217, 191, 0.65)',
    )
  }

  ctx.restore()
}
