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
      // Proceed even if font check fails
    }
  }

  // Sleek 9:16 Instagram Story Editorial Pass (1080 x 1920)
  const width = 1080
  const height = 1920
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Clean Alabaster Studio Background (#EFECE8)
  ctx.fillStyle = '#EFECE8'
  ctx.fillRect(0, 0, width, height)

  // 2. Centered Pure White Editorial Pass Card (#FFFFFF)
  const cardX = 96
  const cardY = 176
  const cardW = 888
  const cardH = 1568

  ctx.save()
  ctx.shadowColor = 'rgba(26, 27, 30, 0.14)'
  ctx.shadowBlur = 54
  ctx.shadowOffsetY = 24
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(cardX, cardY, cardW, cardH)
  ctx.restore()

  // Dark Obsidian Editorial Top Header Band inside Card
  const headerH = 440
  ctx.fillStyle = '#1A1B1E'
  ctx.fillRect(cardX, cardY, cardW, headerH)

  const padX = cardX + 76
  const innerW = cardW - 152

  ctx.fillStyle = '#E8D9BF'
  ctx.font = '500 22px "Montserrat", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('GRADUATION INVITATION PASS', padX, cardY + 96)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
  ctx.textAlign = 'right'
  ctx.fillText(submission.ticketCode, cardX + cardW - 76, cardY + 96)

  // Champagne Calligraphy "Graduation"
  ctx.textAlign = 'left'
  ctx.fillStyle = '#E8D9BF'
  ctx.font = '400 112px "Great Vibes", cursive'
  ctx.fillText('Graduation', padX, cardY + 242)

  // Tall Editorial Serif Title
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '400 54px "Cormorant Garamond", Georgia, serif'
  ctx.fillText('LỄ TỐT NGHIỆP', padX, cardY + 324)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '400 22px "Montserrat", sans-serif'
  ctx.fillText(INVITATION_INFO.dateDots, padX, cardY + 378)

  // 3. White Body: Guest Name & Details
  const bodyY = cardY + headerH + 92

  ctx.fillStyle = '#B89768'
  ctx.font = '500 22px "Montserrat", sans-serif'
  ctx.fillText('PERSONAL INVITATION FOR', padX, bodyY)

  ctx.fillStyle = '#1E1F23'
  ctx.font = 'italic 500 72px "Cormorant Garamond", Georgia, serif'
  const afterGuestY = drawWrappedText(
    ctx,
    submission.guestName,
    padX,
    bodyY + 86,
    innerW,
    82,
  )

  const statusText =
    submission.status === 'attending'
      ? `Đã xác nhận tham dự · ${submission.guestsCount} người`
      : 'Đã gửi lời chúc từ xa'

  ctx.fillStyle = '#8C3B3A'
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif'
  ctx.fillText(statusText, padX, afterGuestY + 22)

  // Hairline divider
  const infoY = Math.max(afterGuestY + 116, bodyY + 260)
  ctx.strokeStyle = 'rgba(30, 31, 35, 0.12)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(padX, infoY - 40)
  ctx.lineTo(cardX + cardW - 76, infoY - 40)
  ctx.stroke()

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 22px "Montserrat", sans-serif'
  ctx.fillText('DATE & TIME', padX, infoY + 16)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '500 40px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(
    `${EVENT_TICKET.dateDisplay} · ${EVENT_TICKET.timeDisplay}`,
    padX,
    infoY + 68,
  )

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 22px "Montserrat", sans-serif'
  ctx.fillText('LOCATION', padX, infoY + 156)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '600 40px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(EVENT_TICKET.venueName, padX, infoY + 208)

  ctx.fillStyle = '#6E7076'
  ctx.font = '300 26px "Be Vietnam Pro", sans-serif'
  drawWrappedText(
    ctx,
    EVENT_TICKET.venueAddress,
    padX,
    infoY + 258,
    innerW,
    38,
  )

  // 4. Footer Band inside Card
  const footerY = cardY + cardH - 210
  ctx.fillStyle = '#F8F6F3'
  ctx.fillRect(cardX, footerY, cardW, 210)

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 20px "Montserrat", sans-serif'
  ctx.fillText('GRADUATE', padX, footerY + 72)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '600 42px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(INVITATION_INFO.graduateName, padX, footerY + 124)

  ctx.fillStyle = '#6E7076'
  ctx.font = '300 24px "Be Vietnam Pro", sans-serif'
  ctx.fillText(INVITATION_INFO.university, padX, footerY + 166)

  // 3 circular Dresscode dots on bottom-right
  EVENT_TICKET.dresscodeSwatches.forEach((swatch, idx) => {
    const cx = cardX + cardW - 76 - (2 - idx) * 58 - 18
    const cy = footerY + 114
    ctx.beginPath()
    ctx.arc(cx, cy, 20, 0, Math.PI * 2)
    ctx.fillStyle = swatch.hex
    ctx.fill()
    ctx.strokeStyle = 'rgba(30, 31, 35, 0.2)'
    ctx.lineWidth = 2
    ctx.stroke()
  })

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
