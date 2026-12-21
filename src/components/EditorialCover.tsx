import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'
import { MusicToggle } from './MusicToggle'

interface EditorialCoverProps {
  isRevealed: boolean
  isPlaying: boolean
  onToggleAudio: () => void
}

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

export function EditorialCover({
  isRevealed,
  isPlaying,
  onToggleAudio,
}: EditorialCoverProps) {
  const artworkRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: artworkRef,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '5%'])

  return (
    <section
      aria-label="Bìa thiệp mời lễ tốt nghiệp"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-paper-stock pt-4 pb-8 sm:min-h-[840px]"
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

      {/* Top-right corner: ONLY the clean borderless music toggle */}
      <header className="relative flex w-full justify-end px-4">
        <MusicToggle isPlaying={isPlaying} onToggle={onToggleAudio} />
      </header>

      {/* Editorial Title Block above photograph */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.85, y: 4 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative px-6 pt-2 pb-5 text-left"
      >
        <p className="text-[12.5px] font-medium tracking-[0.04em] text-stamp-red">
          {INVITATION_INFO.eyebrow}
        </p>
        <h1 className="mt-1.5 font-display text-[clamp(38px,10.5vw,46px)] leading-[1.12] font-semibold tracking-[-0.02em] text-academic-navy">
          {INVITATION_INFO.title}
        </h1>
      </motion.div>

      {/* Framed 35mm Editorial Photograph with calm film unveil & understated Burgundy print mark */}
      <div ref={artworkRef} className="relative px-4">
        <div className="relative aspect-[3/4] w-full bg-[#FCFBF8] p-[6px] shadow-[0_18px_36px_-18px_rgba(27,32,41,0.22),0_4px_12px_-4px_rgba(28,30,34,0.08)] ring-1 ring-academic-navy/10">
          {/* Ultra-restrained muted bronze hairline corner ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[1px] -left-[1px] z-10 h-4 w-4 border-t border-l border-antique-gold/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[1px] -right-[1px] z-10 h-4 w-4 border-t border-r border-antique-gold/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[1px] -left-[1px] z-10 h-4 w-4 border-b border-l border-antique-gold/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[1px] -bottom-[1px] z-10 h-4 w-4 border-r border-b border-antique-gold/70"
          />

          <div className="h-full w-full overflow-hidden bg-desk-linen/40">
            <motion.img
              src={INVITATION_INFO.heroImage}
              alt="Ảnh chụp film lễ tốt nghiệp"
              style={{ y: imageY }}
              initial={{ scale: 1.045 }}
              animate={isRevealed ? { scale: 1 } : { scale: 1.045 }}
              transition={{ duration: 1.25, ease: EASE_CINEMA }}
              className="film-grade h-[106%] w-full -translate-y-[3%] object-cover object-center"
            />
          </div>

          {/* Quiet Deep Burgundy ink mark settling smoothly without shaking the page */}
          {isRevealed && (
            <motion.div
              aria-label="Dấu ấn Đã Tốt Nghiệp"
              initial={{ opacity: 0, scale: 1.08, rotate: -10 }}
              animate={{ opacity: 0.78, scale: 1, rotate: -8 }}
              transition={{
                delay: 0.45,
                duration: 0.65,
                ease: EASE_CINEMA,
              }}
              className="stamp-distress pointer-events-none absolute right-2.5 -bottom-3.5 z-10 select-none border-[1.75px] border-stamp-red bg-paper-stock/85 p-[2.5px] backdrop-blur-[1px]"
            >
              <div className="border border-stamp-red/80 px-2.5 py-1">
                <span className="block font-sans text-[11px] leading-none font-semibold tracking-[0.14em] whitespace-nowrap text-stamp-red">
                  {INVITATION_INFO.stampText}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Airy, unboxed footer with calm breathing space */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.85, y: 4 }}
        transition={{ duration: 0.9, delay: 0.14, ease: EASE_CINEMA }}
        className="relative px-6 pt-8 pb-2 text-left"
      >
        <p className="font-display text-[24px] leading-snug font-semibold text-academic-navy">
          {INVITATION_INFO.graduateName}
        </p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed font-normal text-ink-primary/85">
          {INVITATION_INFO.university}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed font-normal text-ink-muted">
          {INVITATION_INFO.dateTime}
        </p>
      </motion.footer>
    </section>
  )
}
