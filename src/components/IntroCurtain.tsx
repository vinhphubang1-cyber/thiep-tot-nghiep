import { motion } from 'framer-motion'
import { ArrowRight, Music } from 'lucide-react'
import { INVITATION_INFO } from '../data/invitation'

interface IntroCurtainProps {
  guestName: string
  onEnter: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function IntroCurtain({ guestName, onEnter }: IntroCurtainProps) {
  return (
    <motion.div
      aria-label="Màn hình mở đầu thiệp mời"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -28,
        transition: { duration: 0.65, ease: EASE_CINEMA },
      }}
      className="fixed inset-0 z-50 mx-auto flex w-full max-w-[430px] flex-col justify-between overflow-hidden bg-obsidian text-white"
    >
      {/* Full-bleed dark-tinted editorial background photo with gentle Ken Burns drift */}
      <motion.img
        src={INVITATION_INFO.heroImage}
        alt=""
        aria-hidden="true"
        draggable={false}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1.01 }}
        transition={{ duration: 8, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 select-none"
      />

      {/* Sleek dark editorial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#111215]/70 via-[#111215]/45 to-[#111215]/88"
      />

      {/* Top Bar: Minimalist edition label + CineLove-style SKIP pill */}
      <header className="relative z-10 flex items-center justify-between px-6 pt-6">
        <span className="font-geo text-[10px] font-medium tracking-[0.26em] text-white/75 uppercase">
          GRADUATION · 2027
        </span>
        <button
          type="button"
          onClick={onEnter}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-geo text-[10px] font-medium tracking-[0.18em] text-white/90 uppercase backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <span>Bỏ qua</span>
          <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
        </button>
      </header>

      {/* Center Dramatic Magazine Title Lockup */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.12, ease: EASE_CINEMA }}
        className="relative z-10 px-7 text-center"
      >
        <p className="font-script text-[62px] leading-[0.85] text-champagne-soft drop-shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
          {INVITATION_INFO.scriptTitle}
        </p>

        <h1 className="mt-3 font-serif text-[34px] leading-tight font-light tracking-[0.18em] text-white uppercase">
          {INVITATION_INFO.vietnameseTitle}
        </h1>

        <div className="mx-auto my-6 h-[1px] w-12 bg-champagne-soft/55" />

        <p className="font-geo text-[10px] tracking-[0.26em] text-white/65 uppercase">
          Trân trọng kính mời
        </p>
        <p className="mt-2 font-serif text-[30px] leading-snug font-normal italic text-white">
          {guestName}
        </p>
      </motion.div>

      {/* Bottom Sleek Glassmorphic Enter Button */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.28, ease: EASE_CINEMA }}
        className="relative z-10 flex flex-col items-center gap-4 px-6 pb-12"
      >
        <motion.button
          type="button"
          onClick={onEnter}
          whileTap={{ scale: 0.97 }}
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/35 bg-white/14 px-8 py-3.5 font-geo text-[11px] font-medium tracking-[0.24em] text-white uppercase backdrop-blur-md transition-all hover:border-white/60 hover:bg-white/22"
        >
          <Music className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
          <span>Mở thiệp mời</span>
        </motion.button>

        <p className="font-geo text-[10px] tracking-[0.24em] text-white/50">
          {INVITATION_INFO.dateDots}
        </p>
      </motion.div>
    </motion.div>
  )
}
