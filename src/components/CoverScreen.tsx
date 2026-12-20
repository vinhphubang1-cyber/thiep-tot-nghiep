import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { INVITATION_INFO } from '../data/invitation'
import { FallingPetals } from './FallingPetals'
import { MusicToggle } from './MusicToggle'
import { Sparkles } from './Sparkles'

interface CoverScreenProps {
  onOpenInvitation: () => void
}

const EASE_WATERCOLOR = [0.22, 1, 0.36, 1] as const

export function CoverScreen({ onOpenInvitation }: CoverScreenProps) {
  const handleOpenClick = () => {
    confetti({
      particleCount: 48,
      spread: 68,
      startVelocity: 28,
      origin: { y: 0.74 },
      colors: ['#C8A96E', '#F2D7D5', '#8FA38B', '#E5CFA0'],
      scalar: 0.85,
      ticks: 160,
    })

    onOpenInvitation()
  }

  return (
    <section
      aria-label="Bìa thiệp mời lễ tốt nghiệp"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-6 pt-5 pb-8 sm:min-h-[840px]"
    >
      {/* Subtle watercolor paper texture & edge warmth (no z-index so mix-blend-multiply blends naturally) */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-vignette pointer-events-none absolute inset-0"
      />

      {/* Fine-art inner gold hairline border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 rounded-[2px] border border-antique-gold/25"
      />

      {/* Top-left watercolor floral corner with continuous gentle sway */}
      <motion.img
        src="/assets/corner-floral-top.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute -top-5 -left-5 w-[195px] min-[400px]:w-[228px] select-none origin-top-left mix-blend-multiply"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{
          opacity: 0.96,
          scale: 1,
          rotate: [0, 1.4, -0.7, 0.9, 0],
          x: [0, 2, -1, 1, 0],
          y: [0, 1.5, -0.5, 1, 0],
        }}
        transition={{
          opacity: { duration: 1.1, ease: EASE_WATERCOLOR },
          scale: { duration: 1.1, ease: EASE_WATERCOLOR },
          rotate: { duration: 9.5, repeat: Infinity, ease: 'easeInOut' },
          x: { duration: 9.5, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 9.5, repeat: Infinity, ease: 'easeInOut' },
        }}
      />

      {/* Bottom watercolor floral garland (direct child of section so mix-blend-multiply blends cleanly) */}
      <motion.img
        src="/assets/corner-floral-bottom.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute right-0 -bottom-[82px] left-0 mx-auto w-[330px] max-w-[92%] select-none origin-bottom mix-blend-multiply"
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: 0.95,
          y: [0, -2.5, 1, -1.5, 0],
          rotate: [0, -1.1, 0.85, -0.6, 0],
        }}
        transition={{
          opacity: { duration: 1.2, delay: 0.15, ease: EASE_WATERCOLOR },
          y: { duration: 10.5, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 10.5, repeat: Infinity, ease: 'easeInOut' },
        }}
      />

      {/* Falling watercolor petals across the cover */}
      <FallingPetals />

      {/* Top row: Acoustic music pill toggle */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.1, ease: EASE_WATERCOLOR }}
        className="relative flex w-full justify-end pt-1"
      >
        <MusicToggle />
      </motion.header>

      {/* Center hero composition (no z-index/transform on wrapper so inner watercolor images blend directly with paper) */}
      <div className="relative my-auto flex flex-col items-center pt-3 pb-2 text-center">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: EASE_WATERCOLOR }}
          className="mb-1 text-[10.5px] font-medium tracking-[0.28em] uppercase text-sage"
        >
          {INVITATION_INFO.eyebrow}
        </motion.p>

        {/* Graduation cap & scroll watercolor illustration + gold sparkles */}
        <div className="relative -my-4 flex items-center justify-center">
          <Sparkles />
          <motion.img
            src="/assets/hero-cap-scroll.png"
            alt="Minh họa màu nước mũ cử nhân và bằng tốt nghiệp"
            draggable={false}
            className="w-[218px] min-[400px]:w-[232px] max-w-[64vw] select-none mix-blend-multiply"
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -4, 0],
            }}
            transition={{
              opacity: { duration: 0.95, delay: 0.25, ease: EASE_WATERCOLOR },
              scale: { duration: 0.95, delay: 0.25, ease: EASE_WATERCOLOR },
              y: { duration: 6.2, delay: 0.9, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
        </div>

        {/* Main display title resting over watercolor wash */}
        <div className="relative mt-1 flex w-full flex-col items-center justify-center">
          <motion.img
            src="/assets/watercolor-wash.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute top-1/2 right-0 left-0 mx-auto w-[315px] max-w-[92%] -translate-y-1/2 select-none mix-blend-multiply"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.82, scale: [1, 1.025, 1] }}
            transition={{
              opacity: { duration: 1.1, delay: 0.35, ease: EASE_WATERCOLOR },
              scale: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
            }}
          />

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.42, ease: EASE_WATERCOLOR }}
            className="relative font-display text-[clamp(30px,8.2vw,42px)] leading-[1.1] font-semibold tracking-[0.06em] whitespace-nowrap text-espresso"
          >
            {INVITATION_INFO.title}
          </motion.h1>

          {/* Subtle antique-gold ornament divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0.5 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.85, delay: 0.54, ease: EASE_WATERCOLOR }}
            aria-hidden="true"
            className="relative mt-2.5 flex items-center gap-2.5"
          >
            <span className="h-[1px] w-11 bg-gradient-to-r from-transparent to-antique-gold/80" />
            <span className="h-1.5 w-1.5 rotate-45 bg-antique-gold" />
            <span className="h-[1px] w-11 bg-gradient-to-l from-transparent to-antique-gold/80" />
          </motion.div>
        </div>

        {/* Invitation greeting & graduate name */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.62, ease: EASE_WATERCOLOR }}
          className="relative mt-3.5 max-w-[310px] space-y-1"
        >
          <p className="text-[13px] leading-[1.68] font-light text-espresso/85">
            {INVITATION_INFO.subtitlePrefix}
          </p>
          <p className="font-display text-[29px] leading-snug font-semibold italic tracking-[0.02em] text-espresso">
            {INVITATION_INFO.graduateName}
          </p>
        </motion.div>

        {/* Date, time & venue line */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.74, ease: EASE_WATERCOLOR }}
          className="relative mt-4 w-full max-w-[335px] border-y border-antique-gold/35 px-3 py-2.5"
        >
          <p className="text-[12px] leading-relaxed font-medium tracking-[0.02em] text-espresso/90 min-[400px]:text-[12.5px]">
            <span>{INVITATION_INFO.dateLabel}</span>
            <span className="mx-2 text-antique-gold">•</span>
            <span>{INVITATION_INFO.venueLabel}</span>
          </p>
        </motion.div>
      </div>

      {/* Bottom CTA button & scroll cue positioned cleanly above the bottom floral garland */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.86, ease: EASE_WATERCOLOR }}
        className="relative flex flex-col items-center gap-3 pt-2 pb-[98px]"
      >
        <motion.button
          type="button"
          onClick={handleOpenClick}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="btn-sand-gold relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#EAD5A9]/75 px-7 py-3.5 text-[12.5px] font-semibold tracking-[0.14em] text-cream-paper"
        >
          {/* Gliding light sheen across the sand-gold button */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-[#FFFDF8]/45 to-transparent"
            animate={{ x: ['0%', '420%'] }}
            transition={{
              duration: 2.3,
              repeat: Infinity,
              repeatDelay: 2.6,
              ease: 'easeInOut',
            }}
          />
          <span className="relative drop-shadow-[0_1px_1px_rgba(74,63,53,0.18)]">
            {INVITATION_INFO.ctaLabel}
          </span>
        </motion.button>

        {/* Gentle bouncing scroll cue */}
        <motion.button
          type="button"
          onClick={onOpenInvitation}
          className="inline-flex cursor-pointer flex-col items-center gap-0.5 text-[11px] font-normal tracking-[0.12em] text-espresso/70 transition-colors hover:text-espresso"
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span>{INVITATION_INFO.scrollHint}</span>
          <ChevronDown className="h-3.5 w-3.5 text-antique-gold" strokeWidth={1.7} />
        </motion.button>
      </motion.div>
    </section>
  )
}
