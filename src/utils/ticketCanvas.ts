import { EVENT_TICKET, INVITATION_INFO } from '../data/invitation'
import type { RsvpSubmission } from '../lib/rsvpApi'

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/)
  let line = ''
  let currentY = y

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY)
      line = word
      currentY += lineHeight
    } else {
      line = testLine
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY)
    currentY += lineHeight
  }

  return currentY
}

function slugifyName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function downloadGuestTicketPng(
  submission: RsvpSubmission,
): Promise<void> {
  if (typeof document === 'undefined') return

  if ('fonts' in document) {
    try {
      await document.fonts.ready
    } catch {
      // Proceed even if font readiness check fails
    }
  }

  // Instagram Story proportions (1080 x 1920)
  const width = 1080
  const height = 1920
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Warm desk linen outer background (#E5DDD0)
  ctx.fillStyle = '#E5DDD0'
  ctx.fillRect(0, 0, width, height)

  // Soft directional studio light across Story background
  const bgGlow = ctx.createRadialGradient(280, 260, 80, 540, 960, 1180)
  bgGlow.addColorStop(0, 'rgba(255, 253, 248, 0.42)')
  bgGlow.addColorStop(1, 'rgba(27, 42, 74, 0.06)')
  ctx.fillStyle = bgGlow
  ctx.fillRect(0, 0, width, height)

  // Subtle paper speckles
  ctx.fillStyle = 'rgba(27, 42, 74, 0.025)'
  for (let i = 0; i < 420; i += 1) {
    const sx = ((i * 197) % width)
    const sy = ((i * 353) % height)
    ctx.fillRect(sx, sy, 2, 2)
  }

  // 2. Centered Ivory Ticket Card (#FFFDF9)
  const cardX = 96
  const cardY = 180
  const cardW = 888
  const cardH = 1560
  const tearY = cardY + 1140
  const notchR = 30

  // Soft shadow behind card
  ctx.save()
  ctx.shadowColor = 'rgba(27, 42, 74, 0.18)'
  ctx.shadowBlur = 46
  ctx.shadowOffsetY = 22
  ctx.fillStyle = '#FFFDF9'
  ctx.fillRect(cardX, cardY, cardW, cardH)
  ctx.restore()

  // Crisp subtle Navy ticket outline
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.18)'
  ctx.lineWidth = 2
  ctx.strokeRect(cardX, cardY, cardW, cardH)

  // Top fine antique-gold accent bar inside ticket
  ctx.fillStyle = '#1B2A4A'
  ctx.fillRect(cardX, cardY, cardW, 12)

  // Content padding inside ticket
  const padX = cardX + 76
  const innerW = cardW - 152

  // Eyebrow & Guest Ticket Code row
  ctx.fillStyle = '#B83B2A'
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('Vé mời cá nhân hóa', padX, cardY + 108)

  ctx.fillStyle = '#5A6270'
  ctx.font = '600 28px "Be Vietnam Pro", sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(submission.ticketCode, cardX + cardW - 76, cardY + 108)

  // Main Title
  ctx.textAlign = 'left'
  ctx.fillStyle = '#1B2A4A'
  ctx.font = '600 84px "Fraunces", Georgia, serif'
  ctx.fillText(INVITATION_INFO.title, padX, cardY + 216)

  // Thin horizontal hairline rule
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.16)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(padX, cardY + 266)
  ctx.lineTo(cardX + cardW - 76, cardY + 266)
  ctx.stroke()

  // Guest Name Block
  ctx.fillStyle = '#5A6270'
  ctx.font = '400 26px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Thân mời', padX, cardY + 344)

  ctx.fillStyle = '#1B2A4A'
  ctx.font = 'italic 600 66px "Fraunces", Georgia, serif'
  const afterNameY = drawWrappedText(
    ctx,
    submission.guestName,
    padX,
    cardY + 428,
    innerW,
    78,
  )

  const attendanceSummary =
    submission.status === 'attending'
      ? `Xác nhận tham dự — ${submission.guestsCount} người`
      : 'Gửi lời chúc từ xa'

  ctx.fillStyle = '#5A6270'
  ctx.font = '500 28px "Be Vietnam Pro", sans-serif'
  ctx.fillText(attendanceSummary, padX, afterNameY + 16)

  // Details Grid (Date, Time, Venue)
  const detailStartY = Math.max(afterNameY + 106, cardY + 610)
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.14)'
  ctx.beginPath()
  ctx.moveTo(padX, detailStartY - 38)
  ctx.lineTo(cardX + cardW - 76, detailStartY - 38)
  ctx.stroke()

  ctx.fillStyle = '#B83B2A'
  ctx.font = '500 24px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Thời gian', padX, detailStartY + 18)

  ctx.fillStyle = '#1F242D'
  ctx.font = '600 34px "Fraunces", Georgia, serif'
  ctx.fillText(
    `${EVENT_TICKET.dateDisplay}  —  ${EVENT_TICKET.timeDisplay}`,
    padX,
    detailStartY + 66,
  )

  ctx.fillStyle = '#B83B2A'
  ctx.font = '500 24px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Địa điểm', padX, detailStartY + 148)

  ctx.fillStyle = '#1B2A4A'
  ctx.font = '600 34px "Fraunces", Georgia, serif'
  ctx.fillText(EVENT_TICKET.venueName, padX, detailStartY + 196)

  ctx.fillStyle = '#5A6270'
  ctx.font = '400 27px "Be Vietnam Pro", sans-serif'
  drawWrappedText(
    ctx,
    EVENT_TICKET.venueAddress,
    padX,
    detailStartY + 244,
    innerW,
    38,
  )

  // Tilted Red Rubber Stamp ("ĐÃ CHỐT KÈO")
  ctx.save()
  ctx.translate(cardX + cardW - 220, tearY - 122)
  ctx.rotate((-11 * Math.PI) / 180)
  ctx.globalAlpha = 0.85

  const stampW = 306
  const stampH = 84
  ctx.strokeStyle = '#B83B2A'
  ctx.lineWidth = 5
  ctx.strokeRect(-stampW / 2, -stampH / 2, stampW, stampH)

  ctx.lineWidth = 2
  ctx.strokeRect(-stampW / 2 + 8, -stampH / 2 + 8, stampW - 16, stampH - 16)

  ctx.fillStyle = '#B83B2A'
  ctx.font = '700 30px "Be Vietnam Pro", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const stampLabel =
    submission.status === 'attending' ? 'ĐÃ CHỐT KÈO' : 'ĐÃ GỬI LỜI CHÚC'
  ctx.fillText(stampLabel, 0, 2)
  ctx.restore()

  // 3. Perforated tear-line + semicircular side notches
  ctx.save()
  ctx.setLineDash([12, 10])
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.25)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(cardX + 42, tearY)
  ctx.lineTo(cardX + cardW - 42, tearY)
  ctx.stroke()
  ctx.restore()

  // Left & right semicircular die-cut notches matching outer Story background
  ctx.fillStyle = '#E5DDD0'
  ctx.beginPath()
  ctx.arc(cardX, tearY, notchR, -Math.PI / 2, Math.PI / 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.18)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cardX, tearY, notchR, -Math.PI / 2, Math.PI / 2)
  ctx.stroke()

  ctx.fillStyle = '#E5DDD0'
  ctx.beginPath()
  ctx.arc(cardX + cardW, tearY, notchR, Math.PI / 2, (3 * Math.PI) / 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(27, 42, 74, 0.18)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cardX + cardW, tearY, notchR, Math.PI / 2, (3 * Math.PI) / 2)
  ctx.stroke()

  // 4. Lower Ticket Stub: Graduate Signature & Dresscode Swatches
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#5A6270'
  ctx.font = '400 24px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Tân cử nhân', padX, tearY + 96)

  ctx.fillStyle = '#1B2A4A'
  ctx.font = '600 42px "Fraunces", Georgia, serif'
  ctx.fillText(INVITATION_INFO.graduateName, padX, tearY + 150)

  ctx.fillStyle = '#5A6270'
  ctx.font = '400 26px "Be Vietnam Pro", sans-serif'
  ctx.fillText(INVITATION_INFO.university, padX, tearY + 194)

  // Mini dresscode palette dots on lower-right stub
  const swatchStartX = cardX + cardW - 76 - 3 * 54
  EVENT_TICKET.dresscodeSwatches.forEach((swatch, idx) => {
    const sx = swatchStartX + idx * 58
    const sy = tearY + 114
    ctx.fillStyle = swatch.hex
    ctx.fillRect(sx, sy, 42, 42)
    ctx.strokeStyle = 'rgba(27, 42, 74, 0.2)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(sx, sy, 42, 42)
  })

  // Quiet closing note inside bottom stub
  ctx.fillStyle = '#5A6270'
  ctx.font = 'italic 400 28px "Fraunces", Georgia, serif'
  ctx.fillText(
    '“Hẹn chụp cùng bạn một tấm ảnh thật đẹp nhé.”',
    padX,
    cardY + cardH - 84,
  )

  // Trigger clean PNG file download
  const slug = slugifyName(submission.guestName) || 'khach-moi'
  const filename = `ve-moi-le-tot-nghiep-${slug}.png`

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve()
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.setTimeout(() => {
        URL.revokeObjectURL(url)
        resolve()
      }, 1000)
    }, 'image/png')
  })
}
