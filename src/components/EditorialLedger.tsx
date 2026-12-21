import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion'
import { JOURNEY_SECTION, type LedgerEntry } from '../data/invitation'

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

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
      duration: entry.target > 10 ? 1.25 : 0.7,
      delay,
      ease: EASE_STUDIO,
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
      className="font-display text-[36px] leading-none font-semibold tracking-[-0.02em] text-academic-navy tabular-nums"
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
      {/* Subtle paper grain continuity */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      {/* Delicate hairline transition from Scene 1 */}
      <div
        aria-hidden="true"
        className="relative mb-14 h-[1px] w-full bg-academic-navy/15"
      />

      {/* Minimalist section header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, ease: EASE_STUDIO }}
        className="relative text-left"
      >
        <p className="text-[13px] font-medium tracking-[0.06em] text-stamp-red">
          {JOURNEY_SECTION.period}
        </p>
        <h2 className="mt-2 font-display text-[32px] leading-[1.16] font-semibold tracking-[-0.015em] text-academic-navy">
          {JOURNEY_SECTION.heading}
        </h2>
      </motion.header>

      {/* 3 vertical editorial ledger rows paired with real risograph spot illustrations */}
      <ul className="mt-9 divide-y divide-academic-navy/15 border-y border-academic-navy/15">
        {JOURNEY_SECTION.entries.map((entry, idx) => (
          <li
            key={entry.id}
            className="grid grid-cols-[1fr_72px] items-center gap-4 py-6 text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: EASE_STUDIO,
              }}
            >
              <AnimatedStatNumber entry={entry} delay={0.1 + idx * 0.1} />
              <p className="mt-2 text-[14px] leading-[1.68] font-normal text-ink-primary/85">
                {entry.description}
              </p>
            </motion.div>

            {/* Bespoke risograph spot illustration blended directly onto cotton paper */}
            <motion.img
              src={entry.sketchSrc}
              alt={entry.sketchAlt}
              draggable={false}
              initial={{ opacity: 0, scale: 0.9, rotate: idx % 2 === 0 ? -4 : 4 }}
              whileInView={{ opacity: 0.94, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.72,
                delay: 0.14 + idx * 0.08,
                ease: EASE_STUDIO,
              }}
              className={`h-[68px] w-[72px] object-contain select-none ${
                entry.sketchIsTransparent
                  ? 'drop-shadow-[0_6px_10px_rgba(27,42,74,0.14)]'
                  : 'mix-blend-multiply'
              }`}
            />
          </li>
        ))}
      </ul>

      {/* Closing quote with scroll-linked vertical stamp-red ink rule */}
      <blockquote
        ref={quoteRef}
        className="relative mt-11 pl-5 text-left"
      >
        <motion.span
          aria-hidden="true"
          style={{ scaleY: barScaleY }}
          className="absolute top-1 bottom-1 left-0 w-[2px] origin-top bg-stamp-red"
        />
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE_STUDIO }}
          className="font-display text-[19px] leading-[1.6] font-normal italic text-academic-navy/90"
        >
          “{JOURNEY_SECTION.closingNote}”
        </motion.p>
      </blockquote>
    </section>
  )
}
