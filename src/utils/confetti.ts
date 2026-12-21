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
