// Subtle, restrained tactile Web Audio foley (cotton paper & quiet ink seal only)

let audioCtx: AudioContext | null = null
let foleyEnabled = true

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !foleyEnabled) return null

  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctx) return null

  if (!audioCtx) {
    try {
      audioCtx = new Ctx()
    } catch {
      return null
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }

  return audioCtx
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const length = Math.max(1, Math.floor(sampleRate * durationSec))
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

export function setFoleyEnabled(enabled: boolean): void {
  foleyEnabled = enabled
}

/** Whisper-soft tactile wax release click */
export function playWaxCrack(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.04)

    gain.gain.setValueAtTime(0.045, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.05)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Soft heavyweight paper slide when belly-band parts */
export function playPaperSlide(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.5)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.2, now)
    filter.frequency.setValueAtTime(620, now)
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.2)
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.48)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.038, now + 0.12)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.5)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Quiet, muted paper-print press sound for RSVP confirmation */
export function playQuietPress(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(115, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09)

    oscGain.gain.setValueAtTime(0.09, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Soft matte photograph card slide when cycling memories */
export function playCardFlick(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.14)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.5, now)
    filter.frequency.setValueAtTime(980, now)
    filter.frequency.exponentialRampToValueAtTime(1850, now + 0.08)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.03, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.14)
  } catch {
    // Ignore audio errors cleanly
  }
}
