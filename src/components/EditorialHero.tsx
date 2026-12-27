import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { getDisplayImageSrc } from '../utils/responsiveImage'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function EditorialHero() {
  const { config } = useInvitationConfig()
  const heroRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  // Cinema scroll depth: photograph drifts smoothly slower than title lockup
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 72])
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.09])
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -22])
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])

  return (
    <section
      ref={heroRef}
      aria-label="Ảnh bìa thiệp mời lễ tốt nghiệp"
      className="relative w-full overflow-hidden bg-canvas pb-5"
    >
      {/* Full-bleed edge-to-edge editorial photograph with scroll parallax + Ken Burns */}
      <div className="relative h-[450px] w-full overflow-hidden sm:h-[510px]">
        <motion.div
          style={{ y: photoY, scale: photoScale }}
          initial={{ scale: 1.08, opacity: 0.88 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.45, ease: EASE_CINEMA }}
          className="h-full w-full will-change-transform"
        >
          <img
            src={getDisplayImageSrc(config.heroImage)}
            alt="Ảnh bìa lễ tốt nghiệp"
            fetchPriority="high"
            decoding="async"
            className="editorial-photo animate-ken-burns h-full w-full object-cover object-[50%_82%]"
          />
        </motion.div>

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
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE_CINEMA }}
          className="absolute inset-x-0 top-16 flex items-center justify-between px-6 font-geo text-[9.5px] font-medium tracking-[0.24em] text-white/92 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)]"
        >
          <span>{config.topLineLeft}</span>
          <span>{config.topLineCenter}</span>
          <span>{config.topLineRight}</span>
        </motion.div>
      </div>

      {/* Overlapping 3-tier Calligraphy + Sleek Geometric Title with Staggered Reveal */}
      <motion.div
        style={{ y: titleY }}
        className="relative -mt-16 px-6 text-center will-change-transform"
      >
        <motion.p
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.16, ease: EASE_CINEMA }}
          className="font-script text-[62px] leading-[0.8] text-champagne drop-shadow-[0_2px_10px_rgba(255,255,255,0.85)]"
        >
          {config.scriptTitle}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14, letterSpacing: '0.46em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.34em' }}
          transition={{ duration: 1.0, delay: 0.28, ease: EASE_CINEMA }}
          className="mt-2 font-geo text-[24px] leading-snug font-extralight text-ink uppercase sm:text-[26px]"
        >
          {config.vietnameseTitle}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.42, ease: EASE_CINEMA }}
          className="mt-2.5 font-geo text-[11.5px] font-normal tracking-[0.3em] text-muted tabular-nums"
        >
          {config.dateDots}
        </motion.p>

        {/* Minimal Kinetic Scroll Cue — dissolves cleanly as soon as guest starts scrolling */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          aria-hidden="true"
          className="mt-5 flex flex-col items-center gap-1.5"
        >
          <span className="font-geo text-[8.5px] font-medium tracking-[0.28em] text-muted/65 uppercase">
            CUỘN XEM TIẾP
          </span>
          <div className="relative h-6 w-[1px] overflow-hidden bg-ink/10">
            <motion.span
              animate={{ y: ['-100%', '200%'] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="block h-3 w-full bg-champagne"
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
