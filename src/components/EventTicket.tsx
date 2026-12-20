import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarPlus, MapPin } from 'lucide-react'
import { EVENT_TICKET } from '../data/invitation'
import { downloadCeremonyIcs } from '../utils/calendar'

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

interface CountdownParts {
  days: string
  hours: string
  minutes: string
  seconds: string
}

function getCountdownParts(targetIso: string): CountdownParts {
  const targetMs = new Date(targetIso).getTime()
  const diffMs = Math.max(0, targetMs - Date.now())

  const totalSeconds = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

export function EventTicket() {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(EVENT_TICKET.startIso),
  )

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownParts(EVENT_TICKET.startIso))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  const countdownItems = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ]

  return (
    <section
      aria-label="Tấm vé tham dự buổi lễ"
      className="relative bg-paper-stock px-5 pt-2 pb-20 sm:px-6"
    >
      {/* Continuous cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      <motion.article
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_STUDIO }}
        className="relative mx-auto w-full border border-academic-navy/15 bg-[#FFFDF9] shadow-[0_18px_38px_-18px_rgba(27,42,74,0.18),0_4px_12px_-4px_rgba(31,36,45,0.08)]"
      >
        {/* UPPER TICKET SECTION: Date, Countdown, Venue & Timeline */}
        <div className="px-6 pt-7 pb-6">
          {/* Header */}
          <header className="text-left">
            <p className="text-[12.5px] font-medium tracking-[0.04em] text-stamp-red">
              {EVENT_TICKET.eyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(26px,7.2vw,31px)] leading-[1.18] font-semibold tracking-[-0.015em] text-academic-navy">
              {EVENT_TICKET.dateDisplay}
            </h2>
          </header>

          {/* Live 4-part unboxed countdown separated by thin vertical hairlines */}
          <div
            aria-label="Đếm ngược đến thời điểm tổ chức"
            className="mt-6 grid grid-cols-4 divide-x divide-academic-navy/15 border-y border-academic-navy/15 py-4 text-center"
          >
            {countdownItems.map((item) => (
              <div key={item.label} className="px-1">
                <p className="font-display text-[26px] leading-none font-semibold text-academic-navy tabular-nums">
                  {item.value}
                </p>
                <p className="mt-1.5 text-[11px] font-normal text-ink-muted">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* Venue & 2 Slim Utility Buttons */}
          <div className="mt-6 text-left">
            <p className="font-display text-[19px] leading-snug font-semibold text-academic-navy">
              {EVENT_TICKET.venueName}
            </p>
            <p className="mt-1 text-[13px] leading-[1.6] font-normal text-ink-muted">
              {EVENT_TICKET.venueAddress}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a
                href={EVENT_TICKET.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-academic-navy/75 bg-transparent px-3 py-2.5 text-[12.5px] font-medium text-academic-navy transition-colors duration-200 hover:border-academic-navy hover:bg-academic-navy hover:text-paper-stock"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                <span>Xem bản đồ</span>
              </a>

              <button
                type="button"
                onClick={downloadCeremonyIcs}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-academic-navy/75 bg-transparent px-3 py-2.5 text-[12.5px] font-medium text-academic-navy transition-colors duration-200 hover:border-academic-navy hover:bg-academic-navy hover:text-paper-stock"
              >
                <CalendarPlus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                <span>Lưu vào lịch</span>
              </button>
            </div>
          </div>

          {/* Compact 3-milestone Timeline (no decorative icons) */}
          <div className="mt-6 border-t border-academic-navy/12 pt-5">
            <ol className="space-y-3.5 text-left">
              {EVENT_TICKET.timeline.map((item) => (
                <li
                  key={item.time}
                  className="grid grid-cols-[50px_1fr] items-baseline gap-3"
                >
                  <span className="text-[13px] font-semibold text-stamp-red tabular-nums">
                    {item.time}
                  </span>
                  <p className="text-[13.5px] leading-[1.6] font-normal text-ink-primary/85">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* PERFORATED TEAR-LINE WITH 2 SEMICIRCULAR SIDE NOTCHES */}
        <div
          aria-hidden="true"
          className="relative flex h-6 w-full items-center"
        >
          {/* Dashed perforation line */}
          <div className="mx-4 w-full border-t border-dashed border-academic-navy/25" />

          {/* Left die-cut semicircular notch matching #F4EFE6 background */}
          <span className="pointer-events-none absolute top-1/2 -left-[13px] h-6 w-6 -translate-y-1/2 overflow-hidden rounded-full border border-academic-navy/15 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>
          {/* Clean mask hiding the outer left half of the notch ring */}
          <span className="pointer-events-none absolute top-1/2 -left-[15px] h-7 w-[14px] -translate-y-1/2 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>

          {/* Right die-cut semicircular notch matching #F4EFE6 background */}
          <span className="pointer-events-none absolute top-1/2 -right-[13px] h-6 w-6 -translate-y-1/2 overflow-hidden rounded-full border border-academic-navy/15 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>
          {/* Clean mask hiding the outer right half of the notch ring */}
          <span className="pointer-events-none absolute top-1/2 -right-[15px] h-7 w-[14px] -translate-y-1/2 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>
        </div>

        {/* LOWER TICKET STUB: Dresscode Pantone Swatches */}
        <div className="px-6 pt-4 pb-7 text-left">
          <p className="text-[12.5px] font-medium tracking-[0.03em] text-ink-muted">
            {EVENT_TICKET.dresscodeHeading}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {EVENT_TICKET.dresscodeSwatches.map((swatch) => (
              <div
                key={swatch.hex}
                className="border border-academic-navy/12 bg-[#FFFDF9] p-1.5 pb-2"
              >
                <div
                  className="aspect-[4/3] w-full rounded-[3px] ring-1 ring-inset ring-academic-navy/10"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <p className="mt-2 text-center text-[11.5px] font-medium text-ink-primary/85">
                  {swatch.name}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[13px] leading-[1.65] font-normal text-balance text-ink-muted">
            {EVENT_TICKET.dresscodeNote}
          </p>
        </div>
      </motion.article>
    </section>
  )
}
