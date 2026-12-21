import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarPlus, MapPin } from 'lucide-react'
import { EVENT_TICKET } from '../data/invitation'
import { downloadCeremonyIcs } from '../utils/calendar'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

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

function buildMonthGrid(year: number, monthIndex: number): (number | null)[] {
  const firstDayJs = new Date(year, monthIndex, 1).getDay() // 0=Sun..6=Sat
  const mondayOffset = (firstDayJs + 6) % 7 // Mon=0..Sun=6
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()

  const cells: (number | null)[] = []
  for (let i = 0; i < mondayOffset; i += 1) cells.push(null)
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

const CALENDAR_CELLS = buildMonthGrid(
  EVENT_TICKET.calendarYear,
  EVENT_TICKET.calendarMonthIndex,
)

export function SaveTheDateSection() {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(EVENT_TICKET.startIso),
  )
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number | null>(null)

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

  const activeTip =
    selectedSwatchIdx !== null
      ? EVENT_TICKET.dresscodeSwatches[selectedSwatchIdx]?.tip
      : EVENT_TICKET.dresscodeNote

  return (
    <section
      aria-label="Thông tin buổi lễ, lịch và bản đồ"
      className="relative overflow-hidden bg-canvas px-6 pt-8 pb-20 text-center"
    >
      {/* Oversized faint Prata watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 font-serif text-[48px] leading-none tracking-[0.14em] whitespace-nowrap text-ink/[0.04] uppercase select-none"
      >
        SAVE THE DATE
      </span>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="relative"
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.3em] text-muted uppercase">
          THÔNG TIN BUỔI LỄ
        </p>
        <h2 className="mt-1 font-script text-[50px] leading-none text-champagne">
          Save the Date
        </h2>
      </motion.header>

      {/* Sleek Dark Slate Time & Live Countdown Card — straight lining Prata date + crisp Manrope digits */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mt-7 overflow-hidden rounded-[8px] bg-obsidian px-5 py-7 text-white shadow-[0_18px_40px_-18px_rgba(26,27,30,0.45)]"
      >
        <p className="font-geo text-[10.5px] font-medium tracking-[0.26em] text-champagne-soft/85 uppercase tabular-nums">
          {EVENT_TICKET.timeDisplay}
        </p>
        <p className="mt-2.5 font-serif text-[27px] leading-tight font-light tracking-[0.02em] text-white tabular-nums">
          {EVENT_TICKET.dateDisplay}
        </p>
        <p className="mt-2 text-[12.5px] font-light text-white/70">
          {EVENT_TICKET.venueName}
        </p>

        {/* Live 4-part Hairline Countdown with razor-straight geometric Manrope digits */}
        <div
          aria-label="Đếm ngược đến ngày tốt nghiệp"
          className="mt-6 grid grid-cols-4 divide-x divide-white/15 border-t border-white/15 pt-5"
        >
          {countdownItems.map((item) => (
            <div key={item.label} className="px-1 text-center">
              <p className="font-geo text-[26px] leading-none font-light tracking-[-0.02em] text-white tabular-nums">
                {item.value}
              </p>
              <p className="mt-2 font-geo text-[9px] font-medium tracking-[0.18em] text-white/55 uppercase">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Modern Marked Editorial Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="mt-8 overflow-hidden rounded-[8px] border border-ink/10 bg-canvas"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <span className="font-serif text-[19px] font-normal text-ink tabular-nums">
            {EVENT_TICKET.calendarMonthLabel}
          </span>
          <span className="font-geo text-[9.5px] font-medium tracking-[0.2em] text-champagne uppercase">
            GRADUATION DAY
          </span>
        </div>

        {/* Champagne weekday header bar */}
        <div className="grid grid-cols-7 bg-champagne-soft/75 py-2 font-geo text-[10px] font-semibold tracking-[0.12em] text-ink">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        {/* Days grid with circled highlight on day 15 */}
        <div className="grid grid-cols-7 gap-y-1.5 px-2 py-3.5 font-geo text-[12px] text-ink/80">
          {CALENDAR_CELLS.map((day, idx) => {
            const isTarget = day === EVENT_TICKET.calendarHighlightDay
            return (
              <div
                key={`cal-${idx}`}
                className="flex h-8 items-center justify-center"
              >
                {day !== null ? (
                  isTarget ? (
                    <span
                      aria-label={`Ngày lễ tốt nghiệp ${day}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-wine font-semibold text-white shadow-[0_4px_12px_rgba(140,59,58,0.35)]"
                    >
                      {day}
                    </span>
                  ) : (
                    <span>{day}</span>
                  )
                ) : null}
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Sleek Editorial Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="mt-10 text-left"
      >
        <p className="text-center font-geo text-[9.5px] font-medium tracking-[0.28em] text-muted uppercase">
          TIMELINE · LỊCH TRÌNH
        </p>

        <ol className="mt-5 divide-y divide-ink/8 border-y border-ink/8">
          {EVENT_TICKET.timeline.map((item) => (
            <li
              key={item.time}
              className="grid grid-cols-[58px_1fr] items-baseline gap-4 py-4"
            >
              <span className="font-geo text-[12px] font-semibold tracking-[0.06em] text-champagne tabular-nums">
                {item.time}
              </span>
              <div>
                <p className="text-[13.5px] font-medium text-ink">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed font-light text-muted">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </motion.div>

      {/* Minimalist Interactive Dresscode Swatches */}
      <div className="mt-10">
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-muted uppercase">
          DRESSCODE · {EVENT_TICKET.dresscodeHeading}
        </p>

        <div className="mt-4 flex items-center justify-center gap-5">
          {EVENT_TICKET.dresscodeSwatches.map((swatch, idx) => {
            const isSelected = selectedSwatchIdx === idx
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() =>
                  setSelectedSwatchIdx((prev) => (prev === idx ? null : idx))
                }
                aria-pressed={isSelected}
                className="group flex cursor-pointer flex-col items-center gap-2 focus:outline-none"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full border p-[3px] transition-all ${
                    isSelected
                      ? 'scale-105 border-ink'
                      : 'border-ink/15 group-hover:border-ink/45'
                  }`}
                >
                  <span
                    className="h-full w-full rounded-full ring-1 ring-inset ring-black/8"
                    style={{ backgroundColor: swatch.hex }}
                  />
                </span>
                <span
                  className={`text-[11px] transition-colors ${
                    isSelected ? 'font-medium text-ink' : 'font-light text-muted'
                  }`}
                >
                  {swatch.name}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-3 min-h-[38px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={selectedSwatchIdx ?? 'default'}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.22 }}
              className="mx-auto max-w-[310px] text-[12.5px] leading-relaxed font-light text-balance text-muted"
            >
              {activeTip}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Location + Real Embedded Google Map (Signature CineLove Map Block) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mt-12 pt-4"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 font-serif text-[48px] leading-none tracking-[0.14em] text-ink/[0.04] uppercase select-none"
        >
          LOCATION
        </span>

        <p className="relative font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          ĐỊA ĐIỂM TỔ CHỨC
        </p>
        <p className="relative mt-2 font-serif text-[24px] leading-snug font-normal text-ink">
          {EVENT_TICKET.venueName}
        </p>
        <p className="relative mx-auto mt-1 max-w-[300px] text-[12.5px] leading-relaxed font-light text-muted">
          {EVENT_TICKET.venueAddress}
        </p>

        {/* Embedded Google Maps iframe */}
        <div className="mt-5 overflow-hidden rounded-[8px] border border-ink/10 bg-alabaster shadow-[0_12px_28px_-16px_rgba(26,27,30,0.2)]">
          <iframe
            title="Bản đồ địa điểm Lễ Tốt Nghiệp"
            src={EVENT_TICKET.googleMapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[210px] w-full border-0"
          />
        </div>

        {/* Sleek Horizontal Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <a
            href={EVENT_TICKET.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Mở Google Maps</span>
          </a>
          <button
            type="button"
            onClick={downloadCeremonyIcs}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
          >
            <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Lưu vào lịch</span>
          </button>
        </div>
      </motion.div>
    </section>
  )
}
