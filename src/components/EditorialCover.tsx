import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'
import { playStampThud } from '../utils/soundEffects'
import { MusicToggle } from './MusicToggle'

interface EditorialCoverProps {
  isRevealed: boolean
  isPlaying: boolean
  onToggleAudio: () => void
}

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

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
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '8%'])

  // Trigger tactile wooden rubber-stamp "CỘP!" sound synchronized with impact
  useEffect(() => {
    if (!isRevealed) return
    const timer = window.setTimeout(() => {
      playStampThud()
    }, 530)

    return () => window.clearTimeout(timer)
  }, [isRevealed])

  return (
    <motion.section
      aria-label="Bìa thiệp mời lễ tốt nghiệp"
      animate={
        isRevealed
          ? {
              x: [0, 0, -2.8, 3, -1.8, 0.9, 0],
              y: [0, 0, 2.2, -1.6, 1, -0.4, 0],
              rotate: [0, 0, -0.28, 0.24, -0.1, 0.04, 0],
            }
          : { x: 0, y: 0, rotate: 0 }
      }
      transition={{
        duration: 0.85,
        times: [0, 0.62, 0.69, 0.76, 0.84, 0.92, 1],
        ease: 'easeOut',
      }}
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

      {/* Studio Title Block above artwork */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.85, y: 4 }}
        transition={{ duration: 0.6, ease: EASE_STUDIO }}
        className="relative px-6 pt-2 pb-5 text-left"
      >
        <p className="text-[13px] font-medium tracking-[0.03em] text-stamp-red">
          {INVITATION_INFO.eyebrow}
        </p>
        <h1 className="mt-1.5 font-display text-[clamp(38px,10.5vw,46px)] leading-[1.12] font-semibold tracking-[-0.015em] text-academic-navy">
          {INVITATION_INFO.title}
        </h1>
      </motion.div>

      {/* Generous mounted museum art print with vintage paper photo-corners, scroll parallax & 0.5s rubber stamp */}
      <div ref={artworkRef} className="relative px-4">
        <div className="relative aspect-[3/4] w-full bg-[#FAF6EE] p-[6px] shadow-[0_16px_34px_-16px_rgba(27,42,74,0.22),0_3px_10px_-3px_rgba(31,36,45,0.1)] ring-1 ring-academic-navy/10">
          {/* 4 classic archival album photo-corners */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[2px] -left-[2px] z-10 h-5 w-5 border-t-[2px] border-l-[2px] border-antique-gold/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[2px] -right-[2px] z-10 h-5 w-5 border-t-[2px] border-r-[2px] border-antique-gold/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-10 h-5 w-5 border-b-[2px] border-l-[2px] border-antique-gold/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[2px] -bottom-[2px] z-10 h-5 w-5 border-r-[2px] border-b-[2px] border-antique-gold/75"
          />

          <div className="h-full w-full overflow-hidden">
            <motion.img
              src={INVITATION_INFO.heroImage}
              alt="Minh họa nghệ thuật lễ tốt nghiệp"
              style={{ y: imageY }}
              className="h-[108%] w-full -translate-y-[4%] object-cover object-center"
            />
          </div>

          {/* Subtle ink-impact wave ring when rubber stamp hits paper */}
          {isRevealed && (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: [0, 0.35, 0], scale: [0.7, 1.35, 1.65] }}
              transition={{ delay: 0.54, duration: 0.45, ease: 'easeOut' }}
              className="pointer-events-none absolute right-6 -bottom-2 h-10 w-28 -rotate-11 border border-stamp-red/50"
            />
          )}

          {/* Red rubber stamp in bold Be Vietnam Pro with realistic multiply ink blend */}
          {isRevealed && (
            <motion.div
              aria-label="Con dấu Đã Tốt Nghiệp"
              initial={{ opacity: 0, scale: 2.15, rotate: -17 }}
              animate={{ opacity: 0.85, scale: 1, rotate: -11 }}
              transition={{
                delay: 0.5,
                type: 'spring',
                stiffness: 450,
                damping: 23,
                mass: 0.92,
                opacity: { delay: 0.5, duration: 0.14, ease: 'easeOut' },
              }}
              className="stamp-distress pointer-events-none absolute right-2 -bottom-4 z-10 select-none border-[2.5px] border-stamp-red p-[3px] mix-blend-multiply"
            >
              <div className="border border-stamp-red/90 px-3 py-1.5">
                <span className="block font-sans text-[12px] leading-none font-bold tracking-[0.14em] whitespace-nowrap text-stamp-red">
                  {INVITATION_INFO.stampText}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Airy, unboxed footer with generous breathing space */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.85, y: 4 }}
        transition={{ duration: 0.65, delay: 0.12, ease: EASE_STUDIO }}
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
    </motion.section>
  )
}
