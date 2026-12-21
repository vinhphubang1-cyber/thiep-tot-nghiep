// Tactile Web Audio API foley synthesizer (zero external audio files required)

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

/** Subtle crisp wax-seal release pop */
export function playWaxCrack(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(340, now)
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.045)

    gain.gain.setValueAtTime(0.09, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.055)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Soft cotton paper sliding rustle when belly-band parts */
export function playPaperSlide(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.42)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.4, now)
    filter.frequency.setValueAtTime(750, now)
    filter.frequency.exponentialRampToValueAtTime(1950, now + 0.16)
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.38)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.055, now + 0.09)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.42)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Tactile wooden rubber-stamp "CỘP!" thud onto thick paper */
export function playStampThud(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Low warm body impact
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(142, now)
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.11)

    oscGain.gain.setValueAtTime(0.22, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.14)

    // Crisp dry paper surface slap
    const slap = ctx.createBufferSource()
    slap.buffer = createNoiseBuffer(ctx, 0.05)

    const slapFilter = ctx.createBiquadFilter()
    slapFilter.type = 'lowpass'
    slapFilter.frequency.setValueAtTime(1100, now)

    const slapGain = ctx.createGain()
    slapGain.gain.setValueAtTime(0.09, now)
    slapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)

    slap.connect(slapFilter)
    slapFilter.connect(slapGain)
    slapGain.connect(ctx.destination)
    slap.start(now)
    slap.stop(now + 0.05)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Crisp cardstock swish when flicking a Polaroid print */
export function playCardFlick(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.14)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.8, now)
    filter.frequency.setValueAtTime(1200, now)
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.08)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.045, now + 0.025)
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

/** Playful upward air-whoosh + warm acoustic bell tap when tossing a cap */
export function playCapWhoosh(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(320, now)
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.14)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.06, now + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.19)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Warm 4-note celebratory chime for the 5-cap Easter Egg */
export function playEasterEggChime(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.055, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.45)
    })
  } catch {
    // Ignore audio errors cleanly
  }
}
