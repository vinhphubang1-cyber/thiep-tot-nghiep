import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView } from 'framer-motion'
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
    formatLedgerValue(entry.format === 'zero-padded' ? 0 : 0, entry.format),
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
  return (
    <section
      aria-label="Tổng kết hành trình bốn năm"
      className="relative bg-paper-stock px-6 pt-6 pb-16"
    >
      {/* Subtle paper grain & warm daylight continuity */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      <div className="relative">
        {/* Delicate hairline transition from Scene 1 */}
        <div
          aria-hidden="true"
          className="mb-14 h-[1px] w-full bg-academic-navy/15"
        />

        {/* Minimalist section header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: EASE_STUDIO }}
          className="text-left"
        >
          <p className="text-[13px] font-medium tracking-[0.06em] text-stamp-red">
            {JOURNEY_SECTION.period}
          </p>
          <h2 className="mt-2 font-display text-[32px] leading-[1.16] font-semibold tracking-[-0.015em] text-academic-navy">
            {JOURNEY_SECTION.heading}
          </h2>
        </motion.header>

        {/* 3 vertical editorial ledger lines separated by thin 15% Navy hairlines */}
        <ul className="mt-9 divide-y divide-academic-navy/15 border-y border-academic-navy/15">
          {JOURNEY_SECTION.entries.map((entry, idx) => (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.1,
                ease: EASE_STUDIO,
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

        {/* Closing handwritten-spirit quote with thin vertical stamp-red line */}
        <motion.blockquote
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.18, ease: EASE_STUDIO }}
          className="mt-11 border-l-[2px] border-stamp-red pl-4 text-left"
        >
          <p className="font-display text-[19px] leading-[1.6] font-normal italic text-academic-navy/90">
            “{JOURNEY_SECTION.closingNote}”
          </p>
        </motion.blockquote>
      </div>
    </section>
  )
}
