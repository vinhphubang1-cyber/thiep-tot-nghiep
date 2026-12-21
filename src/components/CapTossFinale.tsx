import { useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { CLOSING_SECTION, INVITATION_INFO } from '../data/invitation'
import { incrementCapTossCount, loadCapTossCount } from '../lib/rsvpApi'
import { playCapWhoosh, playEasterEggChime } from '../utils/soundEffects'

interface TossedCap {
  id: number
  driftX: number
  apexY: number
  spinDeg: number
  scale: number
  delay: number
}

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

export function CapTossFinale() {
  const [tossCount, setTossCount] = useState<number>(() => loadCapTossCount())
  const [caps, setCaps] = useState<TossedCap[]>([])
  const [unlockedEasterEgg, setUnlockedEasterEgg] = useState<boolean>(
    () => loadCapTossCount() >= 5,
  )
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const capIdRef = useRef(0)

  const spawnCap = (extraDelay = 0, spreadMultiplier = 1) => {
    capIdRef.current += 1
    const id = capIdRef.current
    const sign = id % 2 === 0 ? 1 : -1
    const driftX = sign * (24 + ((id * 41) % 82)) * spreadMultiplier
    const apexY = -(195 + ((id * 31) % 85))
    const spinDeg = sign * (290 + ((id * 59) % 190))
    const scale = 0.88 + ((id * 17) % 28) / 100

    setCaps((prev) => [
      ...prev.slice(-18),
      { id, driftX, apexY, spinDeg, scale, delay: extraDelay },
    ])

    window.setTimeout(() => {
      setCaps((prev) => prev.filter((item) => item.id !== id))
    }, 1550 + extraDelay * 1000)
  }

  const handleTossCap = () => {
    const nextCount = incrementCapTossCount()
    setTossCount(nextCount)

    const rect = buttonRef.current?.getBoundingClientRect()
    const originX = rect
      ? (rect.left + rect.width / 2) / window.innerWidth
      : 0.5
    const originY = rect ? rect.top / window.innerHeight : 0.8

    const hitMilestone = nextCount % 5 === 0

    if (hitMilestone) {
      setUnlockedEasterEgg(true)
      playEasterEggChime()

      // Joyful 6-cap shower celebration
      for (let i = 0; i < 6; i += 1) {
        spawnCap(i * 0.06, 1.35)
      }

      confetti({
        particleCount: 54,
        spread: 78,
        startVelocity: 34,
        gravity: 0.88,
        origin: { x: originX, y: Math.min(0.9, Math.max(0.2, originY)) },
        colors: ['#C89B3C', '#B83B2A', '#1B2A4A', '#F4EFE6'],
        scalar: 0.85,
        ticks: 160,
      })
    } else {
      playCapWhoosh()
      spawnCap(0, 1)

      confetti({
        particleCount: 16,
        spread: 52,
        startVelocity: 26,
        gravity: 0.95,
        origin: { x: originX, y: Math.min(0.92, Math.max(0.15, originY)) },
        colors: ['#C89B3C', '#B83B2A', '#1B2A4A'],
        scalar: 0.72,
        ticks: 110,
      })
    }
  }

  return (
    <footer
      aria-label="Lời cảm ơn và tung mũ chúc mừng"
      className="relative overflow-hidden bg-paper-stock px-6 pt-4 pb-20 text-center"
    >
      {/* Continuous cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Subtle copperplate laurel corner grounding the bottom left & right */}
      <img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute -bottom-3 -left-3 w-[132px] -rotate-90 select-none opacity-55 mix-blend-multiply"
      />
      <img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute -right-3 -bottom-3 w-[132px] rotate-180 select-none opacity-55 mix-blend-multiply"
      />

      <div className="relative">
        {/* Hairline transition */}
        <div
          aria-hidden="true"
          className="mx-auto mb-14 h-[1px] w-full bg-academic-navy/15"
        />

        {/* Sincere closing thank-you */}
        <p className="font-display text-[26px] leading-[1.3] font-medium italic text-balance text-academic-navy">
          {CLOSING_SECTION.heading}
        </p>

        <p className="mx-auto mt-3.5 max-w-[320px] text-[13.5px] leading-[1.7] font-normal text-balance text-ink-muted">
          {CLOSING_SECTION.message}
        </p>

        <p className="mt-5 font-display text-[19px] font-semibold text-academic-navy">
          {INVITATION_INFO.graduateName}
        </p>

        {/* Interactive Graduation Cap Toss Stage */}
        <div className="relative mt-9 flex flex-col items-center">
          {/* Flying real risograph graduation cap PNGs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-14 left-1/2 h-0 w-0 -translate-x-1/2 overflow-visible"
          >
            <AnimatePresence>
              {caps.map((cap) => (
                <motion.div
                  key={cap.id}
                  initial={{ x: -24, y: 0, rotate: 0, scale: 0.72, opacity: 0 }}
                  animate={{
                    x: [-24, -24 + cap.driftX * 0.65, -24 + cap.driftX],
                    y: [0, cap.apexY, cap.apexY + 78],
                    rotate: [0, cap.spinDeg * 0.75, cap.spinDeg],
                    scale: [0.75, cap.scale, cap.scale * 0.9],
                    opacity: [0, 1, 1, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1.38,
                    delay: cap.delay,
                    times: [0, 0.52, 1],
                    ease: EASE_STUDIO,
                    opacity: {
                      duration: 1.38,
                      delay: cap.delay,
                      times: [0, 0.1, 0.74, 1],
                    },
                  }}
                  className="absolute"
                >
                  <img
                    src="/assets/grad-cap-sticker.png"
                    alt=""
                    draggable={false}
                    className="w-[54px] select-none drop-shadow-[0_8px_12px_rgba(27,42,74,0.24)]"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Minimalist Button featuring the real risograph graduation cap PNG */}
          <motion.button
            ref={buttonRef}
            type="button"
            onClick={handleTossCap}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            className="inline-flex cursor-pointer items-center gap-2.5 border border-academic-navy/75 bg-[#FFFDF9] px-5 py-3 text-[13px] font-medium text-academic-navy shadow-[0_10px_22px_-14px_rgba(27,42,74,0.28)] transition-colors hover:border-academic-navy hover:bg-academic-navy/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy/35"
          >
            <img
              src="/assets/grad-cap-sticker.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[19px] w-auto shrink-0 select-none"
            />
            <span>{CLOSING_SECTION.buttonLabel}</span>
          </motion.button>

          {/* Toss Counter */}
          <p
            aria-live="polite"
            className="mt-3.5 text-[12.5px] font-normal text-ink-muted"
          >
            Đã có{' '}
            <span className="font-semibold text-academic-navy tabular-nums">
              {tossCount}
            </span>{' '}
            chiếc mũ được tung lên
          </p>

          {/* Secret Easter Egg revealed cleanly at 5+ cap tosses */}
          <AnimatePresence>
            {unlockedEasterEgg && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE_STUDIO }}
                className="mt-5 max-w-[290px] border-t border-antique-gold/45 pt-4 font-display text-[16px] leading-[1.55] font-normal italic text-balance text-stamp-red"
              >
                “{CLOSING_SECTION.easterEggNote}”
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </footer>
  )
}
