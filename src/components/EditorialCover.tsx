import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'
import { MusicToggle } from './MusicToggle'

interface EditorialCoverProps {
  guestName: string
  isPlaying: boolean
  onToggleAudio: () => void
  onScrollNext: () => void
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const

export function EditorialCover({
  guestName,
  isPlaying,
  onToggleAudio,
  onScrollNext,
}: EditorialCoverProps) {
  return (
    <motion.section
      aria-label="Bìa tạp chí kỷ yếu lễ tốt nghiệp"
      initial={{ opacity: 0, y: 26 }}
      animate={{
        opacity: 1,
        y: [26, 0, 0, 2.5, -2, 1.2, -0.6, 0],
        x: [0, 0, 0, -3, 3.2, -2, 1.1, 0],
        rotate: [0, 0, 0, -0.32, 0.26, -0.14, 0.06, 0],
      }}
      transition={{
        opacity: { duration: 0.45, ease: EASE_EDITORIAL },
        y: {
          duration: 0.92,
          times: [0, 0.42, 0.59, 0.65, 0.72, 0.8, 0.89, 1],
          ease: 'easeOut',
        },
        x: {
          duration: 0.92,
          times: [0, 0.42, 0.59, 0.65, 0.72, 0.8, 0.89, 1],
          ease: 'easeOut',
        },
        rotate: {
          duration: 0.92,
          times: [0, 0.42, 0.59, 0.65, 0.72, 0.8, 0.89, 1],
          ease: 'easeOut',
        },
      }}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-5 pt-5 pb-6 sm:min-h-[840px] sm:px-6"
    >
      {/* Subtle archival paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-50 mix-blend-multiply"
      />

      {/* Top Masthead Bar: thin horizontal Navy rule */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
        className="relative flex items-center justify-between border-b border-academic-navy pb-2.5"
      >
        <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-academic-navy min-[390px]:text-[10.5px]">
          {INVITATION_INFO.archiveHeader}
        </span>
        <MusicToggle isPlaying={isPlaying} onToggle={onToggleAudio} />
      </motion.header>

      {/* Main Editorial Content */}
      <div className="relative my-auto flex flex-col pt-4 pb-3">
        {/* Asymmetric Left-Aligned Headline Block */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_EDITORIAL }}
          className="text-left"
        >
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.22em] uppercase text-stamp-red">
              {INVITATION_INFO.eyebrow}
            </p>
            <span className="font-hand text-[15px] leading-none text-ink-muted">
              Gửi: {guestName}
            </span>
          </div>

          <h1 className="mt-3 font-display text-[clamp(36px,9.6vw,46px)] leading-[1.1] font-bold tracking-[-0.02em] text-academic-navy">
            {INVITATION_INFO.title}
          </h1>

          <div className="mt-2.5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[2px] w-10 bg-stamp-red"
            />
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-ink-muted">
              {INVITATION_INFO.editionTitle}
            </span>
          </div>
        </motion.div>

        {/* Focal 3:4 Editorial Photo Frame + Rubber Stamp Slam */}
        <motion.figure
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: EASE_EDITORIAL }}
          className="relative mt-4"
        >
          {/* Paper mat frame — swap /assets/hero-editorial.png cleanly for real portrait */}
          <div className="photo-print-shadow relative border border-academic-navy/18 bg-[#FAF6EE] p-[7px]">
            <div className="aspect-[3/4] w-full overflow-hidden bg-desk-linen">
              <img
                src={INVITATION_INFO.heroImage}
                alt="Ảnh bìa kỷ yếu lễ tốt nghiệp Class of 2026"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Editorial photo figure caption */}
          <figcaption className="mt-2 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] uppercase text-ink-muted">
            <span>{INVITATION_INFO.heroCaption}</span>
            <span className="font-hand text-[13px] tracking-normal normal-case text-ink-muted">
              {INVITATION_INFO.programNote}
            </span>
          </figcaption>

          {/* WOW Moment: Red Double-Bordered Rubber Stamp slamming down at 0.5s */}
          <motion.div
            aria-label="Con dấu Đã tốt nghiệp 2026"
            initial={{ opacity: 0, scale: 2.2, rotate: -18 }}
            animate={{ opacity: 0.95, scale: 1, rotate: -12 }}
            transition={{
              delay: 0.5,
              type: 'spring',
              stiffness: 460,
              damping: 22,
              mass: 0.95,
              opacity: { delay: 0.5, duration: 0.14, ease: 'easeOut' },
            }}
            className="rubber-stamp pointer-events-none absolute right-2 bottom-10 z-20 select-none border-[2.5px] border-stamp-red p-[3px]"
          >
            <div className="border border-stamp-red/85 px-2.5 py-1.5 text-center">
              <p className="font-mono text-[10.5px] leading-none font-bold tracking-[0.14em] whitespace-nowrap uppercase text-stamp-red min-[390px]:text-[11px]">
                {INVITATION_INFO.stampText}
              </p>
            </div>
          </motion.div>
        </motion.figure>
      </div>

      {/* Magazine Index 2-Column Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.24, ease: EASE_EDITORIAL }}
        className="relative mt-2 border-t border-academic-navy pt-3.5"
      >
        <div className="grid grid-cols-2 gap-3.5">
          {/* Left Column: Graduate & University */}
          <div className="text-left">
            <p className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-ink-muted">
              TÂN CỬ NHÂN
            </p>
            <p className="mt-0.5 font-display text-[17px] leading-snug font-bold text-ink-primary">
              {INVITATION_INFO.graduateName}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted">
              {INVITATION_INFO.university}
            </p>
          </div>

          {/* Right Column: Ceremony Date & Time */}
          <div className="border-l border-academic-navy/20 pl-3.5 text-left">
            <p className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-ink-muted">
              THỜI GIAN
            </p>
            <p className="mt-0.5 font-mono text-[11.5px] leading-snug font-semibold text-academic-navy">
              {INVITATION_INFO.dateLabel}
            </p>
            <p className="mt-0.5 font-mono text-[11px] leading-snug text-ink-muted">
              {INVITATION_INFO.timeLabel}
            </p>
          </div>
        </div>

        {/* Bottom archival scroll prompt */}
        <div className="mt-4 flex justify-center border-t border-academic-navy/15 pt-3">
          <motion.button
            type="button"
            onClick={onScrollNext}
            className="cursor-pointer font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-ink-muted transition-colors hover:text-academic-navy"
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {INVITATION_INFO.scrollCue}
          </motion.button>
        </div>
      </motion.footer>
    </motion.section>
  )
}
