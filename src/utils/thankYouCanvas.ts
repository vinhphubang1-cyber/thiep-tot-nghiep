import {
  BOUQUET_SLOTS,
  THANK_YOU_ASSETS,
  type WatercolorFlower,
} from '../data/thankYouFlowers'
import { saveImageForDevice } from './mobileActions'

interface ThankYouCardExportParams {
  guestName: string
  graduateName: string
  heading: string
  message: string
  signOff: string
  dateDots: string
  selectedFlowers: WatercolorFlower[]
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load ${src}`))
    img.src = src
  })
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const paragraphs = text.split(/\r?\n/)
  let y = startY

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      y += lineHeight * 0.65
      continue
    }

    let line = ''
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, centerX, y)
        line = word
        y += lineHeight
      } else {
        line = testLine
      }
    }
    if (line) {
      ctx.fillText(line, centerX, y)
      y += lineHeight
    }
    y += lineHeight * 0.25
  }

  return y
}

/**
 * Generates a Story-ready 1080x1920 high-resolution PNG keepsake card
 * featuring the guest's exact 4 watercolor flowers in the cobalt ceramic vase
 * plus their personalized post-graduation thank-you letter.
 */
export async function exportThankYouKeepsakePng(
  params: ThankYouCardExportParams,
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready
  }

  const width = 1080
  const height = 1920
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Soft warm watercolor stationery paper background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
  bgGrad.addColorStop(0, '#FDFBF7')
  bgGrad.addColorStop(0.55, '#FAF7F0')
  bgGrad.addColorStop(1, '#F5EFE5')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Delicate double stationery frame hairline
  ctx.strokeStyle = 'rgba(184, 151, 104, 0.34)'
  ctx.lineWidth = 2
  ctx.strokeRect(48, 48, width - 96, height - 96)
  ctx.strokeStyle = 'rgba(30, 31, 35, 0.08)'
  ctx.lineWidth = 1
  ctx.strokeRect(62, 62, width - 124, height - 124)

  // Top Header
  ctx.textAlign = 'center'
  ctx.fillStyle = '#B89768'
  ctx.font = '500 22px "Manrope", sans-serif'
  ctx.fillText('GRADUATION THANK YOU · FLOWERS FOR YOU', width / 2, 136)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '400 104px "Great Vibes", cursive'
  ctx.fillText('Thank you', width / 2, 244)

  ctx.fillStyle = '#4A4D52'
  ctx.font = 'italic 36px "Newsreader", serif'
  ctx.fillText(`Gửi riêng ${params.guestName}`, width / 2, 304)

  // Load watercolor vase, greenery, and the 4 chosen flowers
  const [vaseImg, eucImg, oliveImg, ...flowerImgs] = await Promise.all([
    loadImage(THANK_YOU_ASSETS.vaseCobalt),
    loadImage(THANK_YOU_ASSETS.leafEucalyptus),
    loadImage(THANK_YOU_ASSETS.leafOlive),
    ...params.selectedFlowers.map((f) => loadImage(f.src)),
  ])

  // Draw bouquet stage centered in upper-middle (mapped from 320x380 to 680x808)
  const scale = 2.15
  const stageW = 320 * scale
  const originX = (width - stageW) / 2
  const originY = 330

  const mouthX = originX + 160 * scale
  const mouthY = originY + 236 * scale

  // Subtle soft oval shadow beneath vase
  ctx.save()
  ctx.fillStyle = 'rgba(30, 31, 35, 0.08)'
  ctx.beginPath()
  ctx.ellipse(
    originX + 160 * scale,
    originY + 344 * scale,
    78 * scale,
    13 * scale,
    0,
    0,
    Math.PI * 2,
  )
  ctx.fill()
  ctx.restore()

  // Greenery sprigs behind flowers
  ctx.save()
  ctx.translate(originX + 128 * scale, originY + 230 * scale)
  ctx.rotate((-18 * Math.PI) / 180)
  ctx.drawImage(eucImg, -68 * scale, -182 * scale, 108 * scale, 196 * scale)
  ctx.restore()

  ctx.save()
  ctx.translate(originX + 194 * scale, originY + 230 * scale)
  ctx.rotate((18 * Math.PI) / 180)
  ctx.drawImage(oliveImg, -36 * scale, -176 * scale, 102 * scale, 190 * scale)
  ctx.restore()

  // Curving sage stems from each flower into the vase mouth
  ctx.save()
  ctx.strokeStyle = '#6D856B'
  ctx.lineWidth = 5.5
  ctx.lineCap = 'round'
  params.selectedFlowers.forEach((_, idx) => {
    const slot = BOUQUET_SLOTS[idx]
    if (!slot) return
    ctx.beginPath()
    ctx.moveTo(mouthX, mouthY + 12)
    ctx.quadraticCurveTo(
      originX + slot.stemControlX * scale,
      originY + slot.stemControlY * scale,
      originX + slot.x * scale,
      originY + slot.y * scale,
    )
    ctx.stroke()
  })
  ctx.restore()

  // Cobalt ceramic vase
  const vaseW = 128 * scale
  const vaseH = (vaseImg.height / vaseImg.width) * vaseW
  ctx.drawImage(
    vaseImg,
    originX + 160 * scale - vaseW / 2,
    originY + 210 * scale,
    vaseW,
    vaseH,
  )

  // Draw the 4 chosen watercolor flower blossoms in slot zIndex order
  const ordered = params.selectedFlowers
    .map((_, idx) => ({
      img: flowerImgs[idx],
      slot: BOUQUET_SLOTS[idx],
    }))
    .filter((entry) => Boolean(entry.img && entry.slot))
    .sort((a, b) => a.slot.zIndex - b.slot.zIndex)

  for (const { img, slot } of ordered) {
    const drawW = slot.size * scale
    const drawH = (img.height / img.width) * drawW
    ctx.save()
    ctx.translate(originX + slot.x * scale, originY + slot.y * scale)
    ctx.rotate((slot.rotate * Math.PI) / 180)
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()
  }

  // Names of the 4 chosen flowers underneath the vase
  const flowerNamesLine = params.selectedFlowers.map((f) => f.name).join('  ·  ')
  ctx.fillStyle = '#8A8275'
  ctx.font = '500 22px "Manrope", sans-serif'
  ctx.fillText(flowerNamesLine, width / 2, 1138)

  // Letter Stationery Card
  const cardX = 110
  const cardY = 1188
  const cardW = width - 220
  const cardH = 580

  ctx.save()
  ctx.fillStyle = '#FFFFFF'
  ctx.shadowColor = 'rgba(26, 27, 30, 0.08)'
  ctx.shadowBlur = 32
  ctx.shadowOffsetY = 12
  ctx.beginPath()
  ctx.roundRect(cardX, cardY, cardW, cardH, 24)
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = 'rgba(184, 151, 104, 0.3)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(cardX, cardY, cardW, cardH, 24)
  ctx.stroke()

  ctx.fillStyle = '#1E1F23'
  ctx.font = 'italic 34px "Newsreader", serif'
  ctx.fillText(params.heading, width / 2, cardY + 76)

  ctx.fillStyle = '#3A3C42'
  ctx.font = '300 29px "Manrope", sans-serif'
  const endY = drawWrappedText(
    ctx,
    params.message,
    width / 2,
    cardY + 144,
    cardW - 110,
    46,
  )

  const signY = Math.min(cardY + cardH - 108, Math.max(endY + 26, cardY + 420))
  ctx.fillStyle = '#7A766F'
  ctx.font = 'italic 28px "Newsreader", serif'
  ctx.fillText(params.signOff, width / 2, signY)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '400 42px "Newsreader", serif'
  ctx.fillText(params.graduateName, width / 2, signY + 56)

  // Bottom Date Footnote
  ctx.fillStyle = '#9A9285'
  ctx.font = '500 21px "Manrope", sans-serif'
  ctx.fillText(`HUB · ${params.dateDots}`, width / 2, height - 86)

  const dataUrl = canvas.toDataURL('image/png')
  const safeName = params.guestName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()

  saveImageForDevice({
    dataUrl,
    filename: `cam-on-${safeName || 'ky-niem'}.png`,
    title: 'Thiệp cảm ơn tốt nghiệp',
  })
}
