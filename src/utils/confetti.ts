import confetti from 'canvas-confetti'

// Refined editorial palette — champagne gold, soft ivory, and deep wine accent (zero neon)
const CHAMPAGNE_PALETTE = ['#B89768', '#E8D9BF', '#8C3B3A', '#F8F6F3', '#D4B88C']

/** Subtle celebratory champagne burst triggered from the floating Heart button */
export function fireChampagneBurst(originX = 0.56, originY = 0.88): void {
  if (typeof window === 'undefined') return
  try {
    confetti({
      particleCount: 22,
      spread: 52,
      startVelocity: 26,
      gravity: 0.85,
      scalar: 0.72,
      ticks: 115,
      origin: { x: originX, y: originY },
      colors: CHAMPAGNE_PALETTE,
      disableForReducedMotion: true,
    })
  } catch {
    // Safe fallback if canvas-confetti is unavailable
  }
}

/** Graceful one-time champagne & wine reveal burst aligned to the 430px artboard when opening the cover */
export function fireOpeningCelebration(): void {
  if (typeof window === 'undefined') return
  try {
    const viewportWidth = Math.max(window.innerWidth, 320)
    const stageHalfRatio = Math.min(0.44, 195 / viewportWidth)
    const leftOriginX = 0.5 - stageHalfRatio
    const rightOriginX = 0.5 + stageHalfRatio

    confetti({
      particleCount: 18,
      angle: 58,
      spread: 48,
      startVelocity: 25,
      gravity: 0.66,
      drift: 0.22,
      scalar: 0.72,
      ticks: 175,
      zIndex: 60,
      origin: { x: leftOriginX, y: 0.3 },
      colors: CHAMPAGNE_PALETTE,
      disableForReducedMotion: true,
    })

    confetti({
      particleCount: 18,
      angle: 122,
      spread: 48,
      startVelocity: 25,
      gravity: 0.66,
      drift: -0.22,
      scalar: 0.72,
      ticks: 175,
      zIndex: 60,
      origin: { x: rightOriginX, y: 0.3 },
      colors: CHAMPAGNE_PALETTE,
      disableForReducedMotion: true,
    })
  } catch {
    // Safe fallback
  }
}

/** Dual-side editorial champagne confetti shower on RSVP confirmation */
export function fireRsvpCelebration(): void {
  if (typeof window === 'undefined') return
  try {
    confetti({
      particleCount: 28,
      angle: 62,
      spread: 50,
      startVelocity: 34,
      gravity: 0.9,
      scalar: 0.78,
      origin: { x: 0.2, y: 0.75 },
      colors: CHAMPAGNE_PALETTE,
      disableForReducedMotion: true,
    })
    confetti({
      particleCount: 28,
      angle: 118,
      spread: 50,
      startVelocity: 34,
      gravity: 0.9,
      scalar: 0.78,
      origin: { x: 0.8, y: 0.75 },
      colors: CHAMPAGNE_PALETTE,
      disableForReducedMotion: true,
    })
  } catch {
    // Safe fallback
  }
}
