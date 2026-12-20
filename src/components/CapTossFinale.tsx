import { useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { CLOSING_SECTION, INVITATION_INFO } from '../data/invitation'
import { incrementCapTossCount, loadCapTossCount } from '../lib/rsvpApi'

interface TossedCap {
  id: number
  driftX: number
  apexY: number
  spinDeg: number
  scale: number
}

function GraduationCapSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top mortarboard diamond */}
      <path
        d="M18 3L3 10.5L18 18L33 10.5L18 3Z"
        fill="#1B2A4A"
        stroke="#1B2A4A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Cap crown */}
      <path
        d="M9.5 14V20.5C9.5 22.4 13.3 24.2 18 24.2C22.7 24.2 26.5 22.4 26.5 20.5V14"
        stroke="#1B2A4A"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#1B2A4A"
        fillOpacity="0.92"
      />
      {/* Antique-gold tassel */}
      <path
        d="M18 10.5L28.5 13.2V21.5"
        stroke="#C89B3C"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28.5" cy="22.4" r="1.7" fill="#C89B3C" />
    </svg>
  )
}

export function CapTossFinale() {
  const [tossCount, setTossCount] = useState<number>(() => loadCapTossCount())
  const [caps, setCaps] = useState<TossedCap[]>([])
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const capIdRef = useRef(0)

  const handleTossCap = () => {
    const nextCount = incrementCapTossCount()
    setTossCount(nextCount)

    capIdRef.current += 1
    const id = capIdRef.current
    const sign = id % 2 === 0 ? 1 : -1
    const driftX = sign * (26 + ((id * 37) % 72))
    const apexY = -(190 + ((id * 29) % 75))
    const spinDeg = sign * (280 + ((id * 53) % 160))
    const scale = 0.92 + ((id * 13) % 24) / 100

    setCaps((prev) => [...prev.slice(-14), { id, driftX, apexY, spinDeg, scale }])

    window.setTimeout(() => {
      setCaps((prev) => prev.filter((item) => item.id !== id))
    }, 1450)

    const rect = buttonRef.current?.getBoundingClientRect()
    const originX = rect
      ? (rect.left + rect.width / 2) / window.innerWidth
      : 0.5
    const originY = rect ? rect.top / window.innerHeight : 0.8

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
          {/* Flying mortarboard caps layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-1/2 h-0 w-0 -translate-x-1/2 overflow-visible"
          >
            <AnimatePresence>
              {caps.map((cap) => (
                <motion.div
                  key={cap.id}
                  initial={{ x: -20, y: 0, rotate: 0, scale: 0.7, opacity: 0 }}
                  animate={{
                    x: [-20, -20 + cap.driftX * 0.65, -20 + cap.driftX],
                    y: [0, cap.apexY, cap.apexY + 72],
                    rotate: [0, cap.spinDeg * 0.75, cap.spinDeg],
                    scale: [0.75, cap.scale, cap.scale * 0.9],
                    opacity: [0, 1, 1, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1.32,
                    times: [0, 0.52, 1],
                    ease: [0.22, 1, 0.36, 1],
                    opacity: {
                      duration: 1.32,
                      times: [0, 0.1, 0.74, 1],
                    },
                  }}
                  className="absolute"
                >
                  <GraduationCapSvg className="h-9 w-11 drop-shadow-[0_6px_10px_rgba(27,42,74,0.2)]" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Minimalist Navy SVG Cap Button */}
          <motion.button
            ref={buttonRef}
            type="button"
            onClick={handleTossCap}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            className="inline-flex cursor-pointer items-center gap-2.5 border border-academic-navy/75 bg-[#FFFDF9] px-5 py-3 text-[13px] font-medium text-academic-navy shadow-[0_10px_22px_-14px_rgba(27,42,74,0.28)] transition-colors hover:border-academic-navy hover:bg-academic-navy/[0.04]"
          >
            <GraduationCapSvg className="h-[18px] w-[22px] shrink-0" />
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
        </div>
      </div>
    </footer>
  )
}
