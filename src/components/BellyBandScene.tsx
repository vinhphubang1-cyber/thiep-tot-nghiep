import { useState } from 'react'
import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'

interface BellyBandSceneProps {
  guestName: string
  onOpenStart: () => void
  onOpenComplete: () => void
}

function OrganicWaxSeal() {
  return (
    <svg
      viewBox="0 0 112 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-[88px] w-[88px] drop-shadow-[0_10px_16px_rgba(27,42,74,0.42)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id="waxBase"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(42 36) rotate(48) scale(72)"
        >
          <stop offset="0%" stopColor="#D3523E" />
          <stop offset="52%" stopColor="#B83B2A" />
          <stop offset="86%" stopColor="#942A1C" />
          <stop offset="100%" stopColor="#7C2014" />
        </radialGradient>

        <radialGradient
          id="waxWell"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(62 64) rotate(-135) scale(52)"
        >
          <stop offset="0%" stopColor="#C44432" />
          <stop offset="68%" stopColor="#A63222" />
          <stop offset="100%" stopColor="#822316" />
        </radialGradient>

        <linearGradient id="waxRimHighlight" x1="20" y1="16" x2="92" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3B8AA" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#B83B2A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#4F120A" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Organic melted-wax outer silhouette (irregular hand-poured edge) */}
      <path
        d="M55.5 7.5C64.2 6.8 72.8 11.4 80.4 16.4C87.9 21.3 96.4 26.8 100.3 35.1C104.2 43.3 101.8 52.8 101.4 61.9C101 70.8 103.6 80.5 98.1 88.2C92.7 95.8 82.4 97.4 73.5 100.6C64.9 103.6 56.8 106.8 47.9 105.1C39.2 103.4 32.1 97.6 24.4 92.8C16.8 88 8.9 83.2 6.6 74.7C4.3 66.2 9.4 57.5 10.2 48.6C11 39.8 7.5 29.8 12.6 22.3C17.8 14.8 28.4 13.7 37.3 11.2C43.5 9.5 49.4 8 55.5 7.5Z"
        fill="url(#waxBase)"
      />

      {/* Subtle melted lip sheen */}
      <path
        d="M55.5 7.5C64.2 6.8 72.8 11.4 80.4 16.4C87.9 21.3 96.4 26.8 100.3 35.1C104.2 43.3 101.8 52.8 101.4 61.9C101 70.8 103.6 80.5 98.1 88.2C92.7 95.8 82.4 97.4 73.5 100.6C64.9 103.6 56.8 106.8 47.9 105.1C39.2 103.4 32.1 97.6 24.4 92.8C16.8 88 8.9 83.2 6.6 74.7C4.3 66.2 9.4 57.5 10.2 48.6C11 39.8 7.5 29.8 12.6 22.3C17.8 14.8 28.4 13.7 37.3 11.2C43.5 9.5 49.4 8 55.5 7.5Z"
        stroke="url(#waxRimHighlight)"
        strokeWidth="2.4"
      />

      {/* Slightly organic stamped brass-die depression */}
      <path
        d="M56.2 21.2C66.4 21.4 76.2 25.4 82.8 32.8C89.2 39.9 91.8 49.8 90.4 59.3C89 68.7 84.1 77.7 76.2 83.3C68.4 88.8 58.3 91.1 48.8 89.4C39.5 87.8 30.8 82.6 25.6 74.6C20.5 66.8 18.8 56.8 20.8 47.6C22.8 38.4 28.4 30.1 36.6 25.4C42.5 22 49.4 21 56.2 21.2Z"
        fill="url(#waxWell)"
        stroke="#6B1B10"
        strokeOpacity="0.45"
        strokeWidth="1.6"
      />

      {/* Soft inner specular highlight along lower-right rim of the recessed well */}
      <path
        d="M78.5 34.5C86.2 42.4 88.8 54.4 84.6 65.2C80.4 76 70.1 84.3 58.2 86.2"
        stroke="#F0B5A6"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Debossed "26" — crisp top-left shadow + warm bottom-right bevel highlight */}
      <text
        x="55"
        y="65"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="30"
        fontWeight="600"
        letterSpacing="0.5"
        fill="#58140B"
        fillOpacity="0.82"
      >
        26
      </text>
      <text
        x="56.8"
        y="66.8"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="30"
        fontWeight="600"
        letterSpacing="0.5"
        fill="#F7D9CE"
        fillOpacity="0.46"
      >
        26
      </text>
      <text
        x="56"
        y="66"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="30"
        fontWeight="600"
        letterSpacing="0.5"
        fill="#A43020"
      >
        26
      </text>
    </svg>
  )
}

export function BellyBandScene({
  guestName,
  onOpenStart,
  onOpenComplete,
}: BellyBandSceneProps) {
  const [phase, setPhase] = useState<'sealed' | 'splitting'>('sealed')

  const handleOpen = () => {
    if (phase !== 'sealed') return
    onOpenStart()
    setPhase('splitting')

    window.setTimeout(() => {
      onOpenComplete()
    }, 820)
  }

  const isSplitting = phase === 'splitting'

  return (
    <motion.section
      aria-label="Mở đai giấy niêm phong thiệp mời"
      initial={{ opacity: 1 }}
      animate={{ opacity: isSplitting ? 0 : 1 }}
      transition={{
        duration: 0.45,
        delay: isSplitting ? 0.36 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="absolute inset-0 z-30 flex flex-col justify-center overflow-hidden bg-paper-stock"
    >
      {/* Natural daylight paper falloff + cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-daylight pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Upper personalized addressee (strictly 2 refined lines in Fraunces) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={isSplitting ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative -mt-12 mb-14 px-8 text-center"
      >
        <p className="font-display text-[16px] font-normal tracking-[0.02em] text-academic-navy/75">
          {INVITATION_INFO.salutation}
        </p>
        <h1 className="mt-2 font-display text-[clamp(30px,8.5vw,38px)] leading-[1.2] font-medium italic text-academic-navy">
          {guestName}
        </h1>
      </motion.div>

      {/* Full-width horizontal Navy Paper Belly-Band with split-apart animation */}
      <div className="relative flex w-full items-center justify-center">
        <div className="relative flex h-[86px] w-full items-stretch">
          {/* Left Half of the Navy Belly-Band */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0 }}
            animate={isSplitting ? { x: '-108%' } : { x: 0 }}
            transition={{
              type: 'spring',
              stiffness: 145,
              damping: 22,
              mass: 0.95,
              delay: isSplitting ? 0.14 : 0,
            }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay" />
            <div className="pointer-events-none absolute inset-x-0 top-[8px] h-[1px] bg-antique-gold/40" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[8px] h-[1px] bg-antique-gold/40" />
          </motion.div>

          {/* Right Half of the Navy Belly-Band */}
          <motion.div
            aria-hidden="true"
            className="belly-band-shadow relative h-full w-1/2 overflow-hidden bg-academic-navy"
            initial={{ x: 0 }}
            animate={isSplitting ? { x: '108%' } : { x: 0 }}
            transition={{
              type: 'spring',
              stiffness: 145,
              damping: 22,
              mass: 0.95,
              delay: isSplitting ? 0.14 : 0,
            }}
          >
            <div className="paper-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay" />
            <div className="pointer-events-none absolute inset-x-0 top-[8px] h-[1px] bg-antique-gold/40" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[8px] h-[1px] bg-antique-gold/40" />
          </motion.div>
        </div>

        {/* Organic melted SVG red wax seal centered on the band */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={isSplitting}
          aria-label="Chạm vào dấu sáp 26 để mở thiệp"
          className="absolute z-10 flex cursor-pointer items-center justify-center rounded-full p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-academic-navy"
          whileHover={!isSplitting ? { scale: 1.05 } : undefined}
          whileTap={!isSplitting ? { scale: 0.94 } : undefined}
          animate={
            isSplitting
              ? { scale: 0.84, opacity: 0, rotate: -10 }
              : { scale: 1, opacity: 1, rotate: 0 }
          }
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <OrganicWaxSeal />
        </motion.button>
      </div>

      {/* Quiet understated prompt beneath the belly-band */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={isSplitting ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: isSplitting ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-10 flex justify-center"
      >
        <button
          type="button"
          onClick={handleOpen}
          disabled={isSplitting}
          className="cursor-pointer text-[13px] font-normal tracking-[0.04em] text-ink-muted transition-colors hover:text-academic-navy"
        >
          {INVITATION_INFO.openHint}
        </button>
      </motion.div>
    </motion.section>
  )
}
