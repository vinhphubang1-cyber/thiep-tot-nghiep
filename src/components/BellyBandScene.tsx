import { useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'
import { playPaperSlide, playWaxCrack } from '../utils/soundEffects'

interface BellyBandSceneProps {
  guestName: string
  onOpenStart: () => void
  onOpenComplete: () => void
}

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

export function BellyBandScene({
  guestName,
  onOpenStart,
  onOpenComplete,
}: BellyBandSceneProps) {
  const [phase, setPhase] = useState<'sealed' | 'cracking' | 'splitting'>('sealed')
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
    setPhase('cracking')

    window.setTimeout(() => {
      playPaperSlide()
      setPhase('splitting')
    }, 150)

    window.setTimeout(() => {
      onOpenComplete()
    }, 920)
  }

  const isCracking = phase === 'cracking'
  const isSplitting = phase === 'splitting'

  return (
    <motion.section
      aria-label="Mở đai giấy niêm phong thiệp mời"
      onMouseMove={handleMouseMove}
      initial={{ opacity: 1 }}
      animate={{ opacity: isSplitting ? 0 : 1 }}
      transition={{
        duration: 0.48,
        delay: isSplitting ? 0.38 : 0,
        ease: EASE_STUDIO,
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

      {/* Blind-deboss letterpress inner border on the heavy cardstock */}
      <div
        aria-hidden="true"
        className="blind-deboss-frame pointer-events-none absolute inset-4"
      />

      {/* Fine engraved olive-laurel sprigs in opposing corners (real copperplate PNG, multiply blend) */}
      <motion.img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 0.72 }}
        transition={{ duration: 0.9, ease: EASE_STUDIO }}
        className="pointer-events-none absolute top-4 left-4 w-[150px] select-none mix-blend-multiply"
      />
      <motion.img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 0.72 }}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE_STUDIO }}
        className="pointer-events-none absolute right-4 bottom-4 w-[150px] rotate-180 select-none mix-blend-multiply"
      />

      {/* Upper personalized addressee (strictly 2 refined lines in Fraunces) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={isSplitting ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE_STUDIO }}
        className="relative -mt-10 mb-14 px-8 text-center"
      >
        <p className="font-display text-[16px] font-normal tracking-[0.02em] text-academic-navy/75">
          {INVITATION_INFO.salutation}
        </p>
        <h1 className="mt-2 font-display text-[clamp(30px,8.5vw,38px)] leading-[1.2] font-medium italic text-academic-navy">
          {guestName}
        </h1>
      </motion.div>

      {/* Full-width horizontal Navy Paper Belly-Band with specular gold foil & split-apart physics */}
      <div className="relative flex w-full items-center justify-center">
        <div className="relative flex h-[92px] w-full items-stretch">
          {/* Left Half of the Navy Belly-Band */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0, rotate: 0 }}
            animate={
              isSplitting ? { x: '-110%', rotate: -1.5 } : { x: 0, rotate: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 135,
              damping: 22,
              mass: 0.96,
            }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-22 mix-blend-overlay" />
            {/* Interactive specular antique-gold sheen tracking pointer */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${foilX * 2}% 50%, rgba(200, 155, 60, 0.22) 0%, rgba(200, 155, 60, 0) 64%)`,
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-[9px] h-[1px] bg-antique-gold/48" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] bg-antique-gold/48" />
          </motion.div>

          {/* Right Half of the Navy Belly-Band */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0, rotate: 0 }}
            animate={
              isSplitting ? { x: '110%', rotate: 1.5 } : { x: 0, rotate: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 135,
              damping: 22,
              mass: 0.96,
            }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-22 mix-blend-overlay" />
            {/* Interactive specular antique-gold sheen tracking pointer */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${(foilX - 50) * 2}% 50%, rgba(200, 155, 60, 0.22) 0%, rgba(200, 155, 60, 0) 64%)`,
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-[9px] h-[1px] bg-antique-gold/48" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] bg-antique-gold/48" />
          </motion.div>
        </div>

        {/* Real macro studio PNG hand-poured red wax seal "26" */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={phase !== 'sealed'}
          aria-label="Chạm vào dấu sáp 26 để mở thiệp"
          className="absolute z-10 flex cursor-pointer items-center justify-center rounded-full p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-academic-navy"
          whileHover={phase === 'sealed' ? { scale: 1.06, rotate: -2 } : undefined}
          whileTap={phase === 'sealed' ? { scale: 0.92 } : undefined}
          animate={
            isSplitting
              ? { scale: 0.78, opacity: 0, rotate: -14, y: -6 }
              : isCracking
                ? { scale: 0.9, rotate: 4, opacity: 1 }
                : { scale: [1, 1.022, 1], opacity: 1, rotate: 0 }
          }
          transition={
            isSplitting
              ? { duration: 0.26, ease: EASE_STUDIO }
              : isCracking
                ? { duration: 0.12, ease: 'easeOut' }
                : { scale: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }
          }
        >
          <img
            src="/assets/wax-seal-26.png"
            alt="Con dấu sáp đỏ nổi số 26"
            draggable={false}
            className="h-[96px] w-[96px] select-none drop-shadow-[0_12px_18px_rgba(12,18,32,0.52)]"
          />
        </motion.button>
      </div>

      {/* Quiet understated prompt beneath the belly-band */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={isSplitting ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{
          duration: 0.65,
          delay: isSplitting ? 0 : 0.2,
          ease: EASE_STUDIO,
        }}
        className="relative mt-11 flex justify-center"
      >
        <button
          type="button"
          onClick={handleOpen}
          disabled={phase !== 'sealed'}
          className="cursor-pointer border-b border-academic-navy/25 pb-0.5 text-[13px] font-normal tracking-[0.04em] text-ink-muted transition-colors hover:border-academic-navy hover:text-academic-navy"
        >
          {INVITATION_INFO.openHint}
        </button>
      </motion.div>
    </motion.section>
  )
}
