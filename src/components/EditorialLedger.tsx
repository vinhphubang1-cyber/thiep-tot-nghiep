import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion'
import { JOURNEY_SECTION, type LedgerEntry } from '../data/invitation'

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

function formatLedgerValue(value: number, format: LedgerEntry['format']): string {
  const rounded = Math.round(value)
  if (format === 'dot-thousands') {
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  if (format === 'plus') {
    return `${rounded}+`
  }
  return rounded.toString().padStart(2, '0')
}

function AnimatedStatNumber({
  entry,
  delay,
}: {
  entry: LedgerEntry
  delay: number
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const isInView = useInView(ref, { once: true, amount: 0.45 })
  const [display, setDisplay] = useState<string>(() =>
    formatLedgerValue(0, entry.format),
  )

  useEffect(() => {
    if (!isInView) return

    const controls = animate(0, entry.target, {
      duration: entry.target > 10 ? 1.4 : 0.85,
      delay,
      ease: EASE_CINEMA,
      onUpdate: (latest) => {
        setDisplay(formatLedgerValue(latest, entry.format))
      },
      onComplete: () => {
        setDisplay(formatLedgerValue(entry.target, entry.format))
      },
    })

    return () => controls.stop()
  }, [delay, entry.format, entry.target, isInView])

  return (
    <span
      ref={ref}
      className="font-display text-[36px] leading-none font-medium tracking-[-0.02em] text-academic-navy tabular-nums"
    >
      {display}
    </span>
  )
}

export function EditorialLedger() {
  const quoteRef = useRef<HTMLQuoteElement | null>(null)
  const { scrollYProgress: quoteProgress } = useScroll({
    target: quoteRef,
    offset: ['start 90%', 'end 65%'],
  })
  const barScaleY = useTransform(quoteProgress, [0, 1], [0.15, 1])

  return (
    <section
      aria-label="Tổng kết hành trình bốn năm"
      className="relative bg-paper-stock px-6 pt-6 pb-16"
    >
      {/* Subtle cotton paper grain continuity */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Delicate hairline transition from Scene 1 */}
      <div
        aria-hidden="true"
        className="relative mb-14 h-[1px] w-full bg-academic-navy/15"
      />

      {/* Pure architectural section header */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative text-left"
      >
        <p className="text-[12.5px] font-medium tracking-[0.06em] text-stamp-red">
          {JOURNEY_SECTION.period}
        </p>
        <h2 className="mt-2 font-display text-[31px] leading-[1.16] font-semibold tracking-[-0.015em] text-academic-navy">
          {JOURNEY_SECTION.heading}
        </h2>
      </motion.header>

      {/* Pure typographic ledger rows — zero cartoon icons */}
      <ul className="relative mt-9 divide-y divide-academic-navy/14 border-y border-academic-navy/14">
        {JOURNEY_SECTION.entries.map((entry, idx) => (
          <motion.li
            key={entry.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.8,
              delay: idx * 0.1,
              ease: EASE_CINEMA,
            }}
            className="grid grid-cols-[106px_1fr] items-baseline gap-4 py-6 text-left"
          >
            <AnimatedStatNumber entry={entry} delay={0.12 + idx * 0.12} />
            <p className="text-[14px] leading-[1.68] font-normal text-ink-primary/85">
              {entry.description}
            </p>
          </motion.li>
        ))}
      </ul>

      {/* Closing quote with calm scroll-drawn Deep Burgundy hairline */}
      <blockquote ref={quoteRef} className="relative mt-11 pl-5 text-left">
        <motion.span
          aria-hidden="true"
          style={{ scaleY: barScaleY }}
          className="absolute top-1 bottom-1 left-0 w-[1.75px] origin-top bg-stamp-red"
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="font-display text-[19px] leading-[1.62] font-normal italic text-academic-navy/90"
        >
          “{JOURNEY_SECTION.closingNote}”
        </motion.p>
      </blockquote>
    </section>
  )
}
