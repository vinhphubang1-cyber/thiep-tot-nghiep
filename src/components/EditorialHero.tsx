import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function EditorialHero() {
  return (
    <section
      aria-label="Ảnh bìa thiệp mời lễ tốt nghiệp"
      className="relative w-full overflow-hidden bg-canvas pb-6"
    >
      {/* Full-bleed edge-to-edge editorial photograph with seamless bottom white melt */}
      <div className="relative h-[450px] w-full overflow-hidden sm:h-[510px]">
        <motion.img
          src={INVITATION_INFO.heroImage}
          alt="Ảnh bìa lễ tốt nghiệp"
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: EASE_CINEMA }}
          className="editorial-photo h-full w-full object-cover object-center"
        />

        {/* Subtle top dark veil for crisp 3-column white poster header */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />

        {/* Signature CineLove bottom white gradient melt (zero hard border) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[190px] bg-gradient-to-b from-transparent via-white/75 to-white"
        />

        {/* Top 3-part wide-tracked uppercase poster typography */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE_CINEMA }}
          className="absolute inset-x-0 top-16 flex items-center justify-between px-6 font-geo text-[9.5px] font-medium tracking-[0.24em] text-white/92 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)]"
        >
          <span>{INVITATION_INFO.topLineLeft}</span>
          <span>{INVITATION_INFO.topLineCenter}</span>
          <span>{INVITATION_INFO.topLineRight}</span>
        </motion.div>
      </div>

      {/* Overlapping 3-tier Calligraphy + Prata + Manrope typography above the floating bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.22, ease: EASE_CINEMA }}
        className="relative -mt-16 px-6 text-center"
      >
        <p className="font-script text-[62px] leading-[0.8] text-champagne drop-shadow-[0_2px_10px_rgba(255,255,255,0.85)]">
          {INVITATION_INFO.scriptTitle}
        </p>

        <h1 className="mt-2 font-geo text-[24px] leading-snug font-extralight tracking-[0.34em] text-ink uppercase sm:text-[26px]">
          {INVITATION_INFO.vietnameseTitle}
        </h1>

        <p className="mt-2.5 font-geo text-[11.5px] font-normal tracking-[0.3em] text-muted tabular-nums">
          {INVITATION_INFO.dateDots}
        </p>
      </motion.div>
    </section>
  )
}
