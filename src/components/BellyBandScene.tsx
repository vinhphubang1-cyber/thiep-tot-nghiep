import { useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'
import { playPaperSlide, playWaxCrack } from '../utils/soundEffects'

interface BellyBandSceneProps {
  guestName: string
  onOpenStart: () => void
  onOpenComplete: () => void
}

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

export function BellyBandScene({
  guestName,
  onOpenStart,
  onOpenComplete,
}: BellyBandSceneProps) {
  const [phase, setPhase] = useState<'sealed' | 'releasing' | 'splitting'>(
    'sealed',
  )
  const [foilX, setFoilX] = useState(50)

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) return
    const pct = ((event.clientX - rect.left) / rect.width) * 100
    setFoilX(Math.min(100, Math.max(0, pct)))
  }

  const handleOpen = () => {
    if (phase !== 'sealed') return
    onOpenStart()
    playWaxCrack()
    setPhase('releasing')

    window.setTimeout(() => {
      playPaperSlide()
      setPhase('splitting')
    }, 170)

    window.setTimeout(() => {
      onOpenComplete()
    }, 1060)
  }

  const isReleasing = phase === 'releasing'
  const isSplitting = phase === 'splitting'

  return (
    <motion.section
      aria-label="Mở đai giấy niêm phong thiệp mời"
      onMouseMove={handleMouseMove}
      initial={{ opacity: 1 }}
      animate={{ opacity: isSplitting ? 0 : 1 }}
      transition={{
        duration: 0.56,
        delay: isSplitting ? 0.42 : 0,
        ease: EASE_CINEMA,
      }}
      className="absolute inset-0 z-30 flex flex-col justify-center overflow-hidden bg-paper-stock"
    >
      {/* Natural directional daylight & cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-daylight pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Blind-deboss letterpress inner border on cotton cardstock */}
      <div
        aria-hidden="true"
        className="blind-deboss-frame pointer-events-none absolute inset-4"
      />

      {/* Whisper-subtle monochrome botanical engraving tucked in opposing corners */}
      <motion.img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 0.34 }}
        transition={{ duration: 1.1, ease: EASE_CINEMA }}
        className="pointer-events-none absolute top-4 left-4 w-[138px] grayscale-[40%] select-none mix-blend-multiply"
      />
      <motion.img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 0.34 }}
        transition={{ duration: 1.1, delay: 0.1, ease: EASE_CINEMA }}
        className="pointer-events-none absolute right-4 bottom-4 w-[138px] rotate-180 grayscale-[40%] select-none mix-blend-multiply"
      />

      {/* Upper personalized addressee (strictly 2 calm lines in Fraunces) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={isSplitting ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative -mt-10 mb-14 px-8 text-center"
      >
        <p className="font-display text-[15px] font-normal tracking-[0.03em] text-ink-muted">
          {INVITATION_INFO.salutation}
        </p>
        <h1 className="mt-2 font-display text-[clamp(30px,8.2vw,37px)] leading-[1.2] font-medium italic text-academic-navy">
          {guestName}
        </h1>
      </motion.div>

      {/* Full-width horizontal Midnight Slate Paper Belly-Band with calm weighted parting */}
      <div className="relative flex w-full items-center justify-center">
        <div className="relative flex h-[90px] w-full items-stretch">
          {/* Left Half */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0 }}
            animate={isSplitting ? { x: '-106%' } : { x: 0 }}
            transition={{ duration: 0.92, ease: EASE_CINEMA }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-18 mix-blend-overlay" />
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle at ${foilX * 2}% 50%, rgba(154, 131, 92, 0.2) 0%, rgba(154, 131, 92, 0) 62%)`,
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-[9px] h-[1px] bg-antique-gold/42" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] bg-antique-gold/42" />
          </motion.div>

          {/* Right Half */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0 }}
            animate={isSplitting ? { x: '106%' } : { x: 0 }}
            transition={{ duration: 0.92, ease: EASE_CINEMA }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-18 mix-blend-overlay" />
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle at ${(foilX - 50) * 2}% 50%, rgba(154, 131, 92, 0.2) 0%, rgba(154, 131, 92, 0) 62%)`,
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-[9px] h-[1px] bg-antique-gold/42" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] bg-antique-gold/42" />
          </motion.div>
        </div>

        {/* Poised Deep-Burgundy tinted real macro wax seal PNG */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={phase !== 'sealed'}
          aria-label="Chạm vào dấu sáp 26 để mở thiệp"
          className="absolute z-10 flex cursor-pointer items-center justify-center rounded-full p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-academic-navy"
          whileHover={phase === 'sealed' ? { scale: 1.035 } : undefined}
          whileTap={phase === 'sealed' ? { scale: 0.95 } : undefined}
          animate={
            isSplitting
              ? { scale: 0.88, opacity: 0 }
              : isReleasing
                ? { scale: 0.95, opacity: 0.92 }
                : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.32, ease: EASE_CINEMA }}
        >
          <img
            src="/assets/wax-seal-26.png"
            alt="Con dấu sáp đỏ rượu vang nổi số 26"
            draggable={false}
            className="h-[92px] w-[92px] brightness-[0.8] contrast-[1.06] hue-rotate-[-6deg] saturate-[0.72] select-none drop-shadow-[0_12px_20px_rgba(10,12,18,0.52)]"
          />
        </motion.button>
      </div>

      {/* Quiet prompt beneath the belly-band */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={isSplitting ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
        transition={{
          duration: 0.85,
          delay: isSplitting ? 0 : 0.25,
          ease: EASE_CINEMA,
        }}
        className="relative mt-11 flex justify-center"
      >
        <button
          type="button"
          onClick={handleOpen}
          disabled={phase !== 'sealed'}
          className="cursor-pointer border-b border-academic-navy/25 pb-0.5 text-[12.5px] font-normal tracking-[0.04em] text-ink-muted transition-colors hover:border-academic-navy hover:text-academic-navy"
        >
          {INVITATION_INFO.openHint}
        </button>
      </motion.div>
    </motion.section>
  )
}
