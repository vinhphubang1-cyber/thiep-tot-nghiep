// Subtle, restrained tactile Web Audio studio foley (paper, 35mm shutter, foil brush, chime)

let audioCtx: AudioContext | null = null
let foleyEnabled = true
let lastScratchTickMs = 0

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

/** Soft heavyweight hardcover paper slide when opening split doors part */
export function playPaperSlide(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.56)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(1.15, now)
    filter.frequency.setValueAtTime(560, now)
    filter.frequency.exponentialRampToValueAtTime(1520, now + 0.22)
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.54)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.045, now + 0.14)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.56)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Authentic mechanical 35mm SLR camera shutter click (two-stage curtain click) */
export function playCameraShutter(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Stage 1: crisp first curtain transient
    const burst1 = ctx.createBufferSource()
    burst1.buffer = createNoiseBuffer(ctx, 0.045)
    const bp1 = ctx.createBiquadFilter()
    bp1.type = 'bandpass'
    bp1.frequency.setValueAtTime(2400, now)
    bp1.Q.setValueAtTime(1.8, now)
    const g1 = ctx.createGain()
    g1.gain.setValueAtTime(0.08, now)
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
    burst1.connect(bp1)
    bp1.connect(g1)
    g1.connect(ctx.destination)
    burst1.start(now)
    burst1.stop(now + 0.045)

    // Stage 2: subtle mechanical mirror return ~55ms later
    const t2 = now + 0.055
    const burst2 = ctx.createBufferSource()
    burst2.buffer = createNoiseBuffer(ctx, 0.05)
    const bp2 = ctx.createBiquadFilter()
    bp2.type = 'bandpass'
    bp2.frequency.setValueAtTime(1650, t2)
    bp2.Q.setValueAtTime(1.5, t2)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.055, t2)
    g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.045)
    burst2.connect(bp2)
    bp2.connect(g2)
    g2.connect(ctx.destination)
    burst2.start(t2)
    burst2.stop(t2 + 0.05)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Whisper-soft metallic foil brush tick throttled while scratching gold foil */
export function playFoilScratchTick(): void {
  const nowMs = performance.now()
  if (nowMs - lastScratchTickMs < 65) return
  lastScratchTickMs = nowMs

  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.055)

    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(2800 + Math.random() * 900, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.022, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.055)
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Delicate warm champagne bell chord when scratch secret reveals */
export function playRevealChime(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99] // Warm C-major triad

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.036, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.65)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.68)
    })
  } catch {
    // Ignore audio errors cleanly
  }
}

/** Quiet, muted tactile press sound for RSVP confirmation & celebration */
export function playQuietPress(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(125, now)
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.09)

    oscGain.gain.setValueAtTime(0.08, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  } catch {
    // Ignore audio errors cleanly
  }
}
