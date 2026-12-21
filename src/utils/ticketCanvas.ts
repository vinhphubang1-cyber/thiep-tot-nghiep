import {
  loadInvitationConfig,
  type InvitationConfig,
} from '../lib/invitationConfig'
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
  config: InvitationConfig = loadInvitationConfig(),
): Promise<void> {
  if (typeof document === 'undefined') return

  if ('fonts' in document) {
    try {
      await document.fonts.ready
    } catch {
      // Proceed even if font check fails
    }
  }

  // Sleek 9:16 Instagram Story Editorial Pass (1080 x 1920) — Prata + Manrope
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
  ctx.font = '500 22px "Manrope", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('GRADUATION INVITATION PASS', padX, cardY + 96)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
  ctx.textAlign = 'right'
  ctx.fillText(submission.ticketCode, cardX + cardW - 76, cardY + 96)

  // Flowing Champagne Calligraphy
  ctx.textAlign = 'left'
  ctx.fillStyle = '#E8D9BF'
  ctx.font = '400 112px "Great Vibes", cursive'
  ctx.fillText(config.scriptTitle, padX, cardY + 242)

  // Sleek Light Manrope Editorial Title
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '300 40px "Manrope", sans-serif'
  ctx.fillText(
    config.vietnameseTitle.toUpperCase().split('').join(' '),
    padX,
    cardY + 320,
  )

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
  ctx.font = '400 22px "Manrope", sans-serif'
  ctx.fillText(config.dateDots, padX, cardY + 378)

  // 3. White Body: Guest Name & Details
  const bodyY = cardY + headerH + 92

  ctx.fillStyle = '#B89768'
  ctx.font = '500 21px "Manrope", sans-serif'
  ctx.fillText('PERSONAL INVITATION FOR', padX, bodyY)

  ctx.fillStyle = '#1E1F23'
  ctx.font = 'italic 300 68px "Newsreader", Georgia, serif'
  const afterGuestY = drawWrappedText(
    ctx,
    submission.guestName,
    padX,
    bodyY + 86,
    innerW,
    80,
  )

  const statusText =
    submission.status === 'attending'
      ? `Đã xác nhận tham dự · ${submission.guestsCount} người`
      : 'Đã gửi lời chúc từ xa'

  const roleLineY = submission.roleTag ? afterGuestY + 14 : afterGuestY
  if (submission.roleTag) {
    ctx.fillStyle = '#B89768'
    ctx.font = '500 22px "Manrope", sans-serif'
    ctx.fillText(submission.roleTag.toUpperCase(), padX, afterGuestY + 8)
  }

  ctx.fillStyle = '#8C3B3A'
  ctx.font = '500 26px "Manrope", sans-serif'
  ctx.fillText(statusText, padX, roleLineY + 32)

  // Hairline divider
  const infoY = Math.max(afterGuestY + 116, bodyY + 260)
  ctx.strokeStyle = 'rgba(30, 31, 35, 0.12)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(padX, infoY - 40)
  ctx.lineTo(cardX + cardW - 76, infoY - 40)
  ctx.stroke()

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 21px "Manrope", sans-serif'
  ctx.fillText('DATE & TIME', padX, infoY + 16)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '400 36px "Newsreader", Georgia, serif'
  ctx.fillText(
    `${config.dateDisplay} · ${config.timeDisplay}`,
    padX,
    infoY + 68,
  )

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 21px "Manrope", sans-serif'
  ctx.fillText('LOCATION', padX, infoY + 156)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '400 36px "Newsreader", Georgia, serif'
  ctx.fillText(config.venueName, padX, infoY + 208)

  ctx.fillStyle = '#6E7076'
  ctx.font = '300 25px "Manrope", sans-serif'
  drawWrappedText(
    ctx,
    config.venueAddress,
    padX,
    infoY + 258,
    innerW,
    38,
  )

  // Optional Guest Handwritten Signature Stamp above Footer
  if (submission.signatureDataUrl) {
    const sigImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = submission.signatureDataUrl!
    })
    if (sigImg) {
      const sigY = cardY + cardH - 350
      ctx.fillStyle = '#B89768'
      ctx.font = '500 18px "Manrope", sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('GUEST SIGNATURE', padX, sigY)
      ctx.drawImage(sigImg, padX, sigY + 12, 300, 90)
    }
  }

  // 4. Footer Band inside Card
  const footerY = cardY + cardH - 210
  ctx.fillStyle = '#F8F6F3'
  ctx.fillRect(cardX, footerY, cardW, 210)

  ctx.fillStyle = '#6E7076'
  ctx.font = '500 20px "Manrope", sans-serif'
  ctx.fillText('GRADUATE', padX, footerY + 72)

  ctx.fillStyle = '#1E1F23'
  ctx.font = '400 38px "Newsreader", Georgia, serif'
  ctx.fillText(config.graduateName, padX, footerY + 124)

  ctx.fillStyle = '#6E7076'
  ctx.font = '300 23px "Manrope", sans-serif'
  ctx.fillText(config.university, padX, footerY + 166)

  // 3 circular Dresscode dots on bottom-right
  config.dresscodeSwatches.forEach((swatch, idx) => {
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
