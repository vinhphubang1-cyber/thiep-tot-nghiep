import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, Check, Link2 } from 'lucide-react'
import { CLOSING_SECTION, INVITATION_INFO } from '../data/invitation'

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

export function ClosingSection() {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    try {
      if (navigator.clipboard && window.location.href) {
        await navigator.clipboard.writeText(window.location.href)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    }
  }

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      aria-label="Lời cảm ơn kết thiệp"
      className="relative overflow-hidden bg-paper-stock px-6 pt-4 pb-20 text-center"
    >
      {/* Continuous cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Whisper-quiet monochrome botanical engraving corners */}
      <img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute -bottom-3 -left-3 w-[124px] -rotate-90 opacity-28 grayscale-[45%] select-none mix-blend-multiply"
      />
      <img
        src="/assets/botanical-laurel-corner.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute -right-3 -bottom-3 w-[124px] rotate-180 opacity-28 grayscale-[45%] select-none mix-blend-multiply"
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-14 h-[1px] w-full bg-academic-navy/14"
        />

        <p className="text-[12px] font-medium tracking-[0.06em] text-stamp-red">
          {CLOSING_SECTION.eyebrow}
        </p>

        <p className="mx-auto mt-3 max-w-[330px] font-display text-[25px] leading-[1.35] font-medium italic text-balance text-academic-navy">
          {CLOSING_SECTION.heading}
        </p>

        <p className="mx-auto mt-4 max-w-[310px] text-[13.5px] leading-[1.72] font-normal text-balance text-ink-muted">
          {CLOSING_SECTION.message}
        </p>

        <div className="mt-7 flex flex-col items-center">
          <span
            aria-hidden="true"
            className="mb-4 h-[1px] w-10 bg-antique-gold/60"
          />
          <p className="font-display text-[20px] font-medium text-academic-navy">
            {INVITATION_INFO.graduateName}
          </p>
          <p className="mt-1 text-[12px] font-normal text-ink-muted">
            {INVITATION_INFO.dateTime}
          </p>
        </div>

        {/* Minimalist calm utility actions */}
        <div className="mt-9 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-academic-navy/30 pb-1 text-[12px] font-medium text-academic-navy transition-colors hover:border-academic-navy focus:outline-none focus-visible:ring-1 focus-visible:ring-academic-navy"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-stamp-red" strokeWidth={1.7} />
            ) : (
              <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            <span>
              {copied
                ? CLOSING_SECTION.shareCopiedLabel
                : CLOSING_SECTION.shareLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex cursor-pointer items-center gap-1 border-b border-ink-muted/30 pb-1 text-[12px] font-normal text-ink-muted transition-colors hover:border-academic-navy hover:text-academic-navy focus:outline-none focus-visible:ring-1 focus-visible:ring-academic-navy"
          >
            <span>{CLOSING_SECTION.backToTopLabel}</span>
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </motion.div>
    </footer>
  )
}
