import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { CalendarPlus, Compass, ExternalLink, Map, MapPin } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { downloadCeremonyIcs } from '../utils/calendar'
import {
  applyGuestSessionToConfig,
  type GuestInviteSession,
} from '../utils/guestSession'
import { HubCampusMap } from './HubCampusMap'

interface SaveTheDateSectionProps {
  guestSession?: GuestInviteSession
}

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
  const firstDayJs = new Date(year, monthIndex, 1).getDay()
  const mondayOffset = (firstDayJs + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()

  const cells: (number | null)[] = []
  for (let i = 0; i < mondayOffset; i += 1) cells.push(null)
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

/** Smooth vertical rolling digit slot for live countdown */
function AnimatedCountdownValue({ value }: { value: string }) {
  return (
    <div className="relative flex h-[30px] items-center justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.32, ease: EASE_CINEMA }}
          className="inline-block font-geo text-[26px] leading-none font-light tracking-[-0.02em] text-white tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

export function SaveTheDateSection({
  guestSession = 'all',
}: SaveTheDateSectionProps) {
  const { config: rawConfig } = useInvitationConfig()
  const config = useMemo(
    () => applyGuestSessionToConfig(rawConfig, guestSession),
    [rawConfig, guestSession],
  )
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(config.startIso),
  )
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number | null>(null)
  const [mapView, setMapView] = useState<'campus' | 'google'>('campus')

  const calendarCells = useMemo(
    () => buildMonthGrid(config.calendarYear, config.calendarMonthIndex),
    [config.calendarYear, config.calendarMonthIndex],
  )

  const sectionRef = useRef<HTMLElement | null>(null)
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const locationRef = useRef<HTMLDivElement | null>(null)

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const saveWatermarkX = useTransform(sectionProgress, [0, 1], [-24, 24])

  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 86%', 'end 62%'],
  })
  const timelineLineScaleY = useTransform(timelineProgress, [0, 1], [0.05, 1])

  const { scrollYProgress: locationProgress } = useScroll({
    target: locationRef,
    offset: ['start end', 'end start'],
  })
  const locationWatermarkX = useTransform(locationProgress, [0, 1], [22, -22])

  useEffect(() => {
    setCountdown(getCountdownParts(config.startIso))
    const interval = window.setInterval(() => {
      setCountdown(getCountdownParts(config.startIso))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [config.startIso])

  const countdownItems = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ]

  const activeTip =
    selectedSwatchIdx !== null
      ? config.dresscodeSwatches[selectedSwatchIdx]?.tip
      : config.dresscodeNote

  return (
    <section
      ref={sectionRef}
      aria-label="Thông tin buổi lễ, lịch và bản đồ"
      className="relative overflow-hidden bg-canvas px-6 pt-8 pb-20 text-center"
    >
      {/* Oversized faint watermark drifting smoothly on scroll */}
      <motion.span
        aria-hidden="true"
        style={{ x: saveWatermarkX }}
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 font-serif text-[48px] leading-none font-light tracking-[0.14em] whitespace-nowrap text-ink/[0.045] uppercase select-none will-change-transform"
      >
        SAVE THE DATE
      </motion.span>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative"
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.3em] text-muted uppercase">
          THÔNG TIN BUỔI LỄ
        </p>
        <h2 className="mt-1 font-script text-[50px] leading-none text-champagne">
          Save the Date
        </h2>
      </motion.header>

      {/* Sleek Dark Slate Time & Vertical-Sliding Countdown Card with Luxury Sheen */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.965 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="card-sheen relative mt-7 rounded-[8px] bg-obsidian px-5 py-7 text-white shadow-[0_20px_44px_-18px_rgba(26,27,30,0.48)]"
      >
        <p className="font-geo text-[10.5px] font-medium tracking-[0.26em] text-champagne-soft/85 uppercase tabular-nums">
          {config.timeDisplay}
        </p>
        <p className="mt-2.5 font-serif text-[27px] leading-tight font-light tracking-[0.02em] text-white tabular-nums">
          {config.dateDisplay}
        </p>
        <p className="mt-2 text-[12.5px] font-light text-white/70">
          {config.venueName}
        </p>

        {/* Live 4-part Countdown with smooth vertical digit roll */}
        <div
          aria-label="Đếm ngược đến ngày tốt nghiệp"
          className="mt-6 grid grid-cols-4 divide-x divide-white/15 border-t border-white/15 pt-5"
        >
          {countdownItems.map((item) => (
            <div key={item.label} className="px-1 text-center">
              <AnimatedCountdownValue value={item.value} />
              <p className="mt-1.5 font-geo text-[9px] font-medium tracking-[0.18em] text-white/55 uppercase">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Modern Calendar with Self-Drawing Hand-Circled Ink Brush & Subtle Breathing Halo on Day 15 */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="mt-8 overflow-hidden rounded-[8px] border border-ink/10 bg-canvas shadow-[0_12px_28px_-20px_rgba(26,27,30,0.14)]"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <span className="font-serif text-[19px] font-normal text-ink tabular-nums">
            {config.calendarMonthLabel}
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

        {/* Days grid with self-drawing organic burgundy brush ring + gentle halo pulse on target day */}
        <div className="grid grid-cols-7 gap-y-1.5 px-2 py-3.5 font-geo text-[12px] text-ink/80">
          {calendarCells.map((day, idx) => {
            const isTarget = day === config.calendarHighlightDay
            return (
              <div
                key={`cal-${idx}`}
                className="flex h-9 items-center justify-center"
              >
                {day !== null ? (
                  isTarget ? (
                    <span
                      aria-label={`Ngày lễ tốt nghiệp ${day}`}
                      className="relative flex h-9 w-9 items-center justify-center font-semibold text-accent-wine"
                    >
                      {/* Gentle outward burgundy halo pulse */}
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0.5 rounded-full border border-accent-wine/50"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{
                          scale: [0.95, 1.48],
                          opacity: [0.55, 0],
                        }}
                        transition={{
                          duration: 2.3,
                          delay: 1.2,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                      />
                      {/* Soft tint wash behind circled date */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full bg-accent-wine/[0.09]"
                      />
                      {/* Animated hand-drawn ink brush loop drawing on scroll */}
                      <svg
                        viewBox="0 0 44 44"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <motion.path
                          d="M24.5 5.5C14.2 4.8 6.4 11.8 6 21.8C5.6 31.6 13.4 38.6 23.2 38.2C33.1 37.8 39.2 30.2 38.6 20.6C38 11.4 31.1 6.4 21.2 7.2"
                          stroke="#8C3B3A"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          whileInView={{ pathLength: 1, opacity: 0.95 }}
                          viewport={{ once: true, amount: 0.55 }}
                          transition={{
                            pathLength: {
                              duration: 1.15,
                              delay: 0.2,
                              ease: EASE_CINEMA,
                            },
                            opacity: { duration: 0.25, delay: 0.18 },
                          }}
                        />
                      </svg>
                      <span className="relative z-10">{day}</span>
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

      {/* Staggered Horizontal Slide-In Editorial Timeline with Scroll-Drawn Vertical Rail & Blooming Nodes */}
      <div ref={timelineRef} className="mt-10 text-left">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE_CINEMA }}
          className="text-center font-geo text-[9.5px] font-medium tracking-[0.28em] text-muted uppercase"
        >
          {guestSession === 'morning'
            ? 'TIMELINE · LỊCH TRÌNH BUỔI SÁNG'
            : guestSession === 'afternoon'
              ? 'TIMELINE · LỊCH TRÌNH BUỔI CHIỀU'
              : 'TIMELINE · LỊCH TRÌNH'}
        </motion.p>

        <div className="relative mt-5 border-y border-ink/8 py-2">
          {/* Scroll-linked champagne hairline connecting timestamps */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-6 left-[64px] w-[1px] bg-ink/8"
          >
            <motion.span
              style={{ scaleY: timelineLineScaleY }}
              className="block h-full w-full origin-top bg-champagne"
            />
          </div>

          <ol className="divide-y divide-ink/8">
            {config.timeline.map((item, idx) => (
              <motion.li
                key={`${item.time}-${idx}`}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{
                  duration: 0.72,
                  delay: idx * 0.14,
                  ease: EASE_CINEMA,
                }}
                className="relative grid grid-cols-[54px_1fr] items-baseline gap-6 py-4"
              >
                {/* Blooming Champagne Node perched right on the vertical rail */}
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 20,
                    delay: idx * 0.14 + 0.12,
                  }}
                  className="pointer-events-none absolute top-[21px] left-[60.5px] h-2 w-2 rounded-full border border-canvas bg-champagne shadow-[0_0_0_2px_rgba(184,151,104,0.22)]"
                />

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
              </motion.li>
            ))}
          </ol>
        </div>
      </div>

      {/* Minimalist Interactive Dresscode Swatches with Staggered Spring Reveal */}
      <div className="mt-10">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE_CINEMA }}
          className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-muted uppercase"
        >
          DRESSCODE · {config.dresscodeHeading}
        </motion.p>

        <div className="mt-4 flex items-center justify-center gap-5">
          {config.dresscodeSwatches.map((swatch, idx) => {
            const isSelected = selectedSwatchIdx === idx
            return (
              <motion.button
                key={swatch.hex}
                type="button"
                initial={{ opacity: 0, y: 16, scale: 0.78 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.45 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 20,
                  delay: idx * 0.1,
                }}
                whileHover={{ y: -3, scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={() =>
                  setSelectedSwatchIdx((prev) => (prev === idx ? null : idx))
                }
                aria-pressed={isSelected}
                className="group flex cursor-pointer flex-col items-center gap-2 focus:outline-none"
              >
                <span
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border p-[3px] transition-all ${
                    isSelected
                      ? 'scale-105 border-ink shadow-[0_0_0_4px_rgba(184,151,104,0.2)]'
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
              </motion.button>
            )
          })}
        </div>

        <div className="mt-3 min-h-[38px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={selectedSwatchIdx ?? 'default'}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-[310px] text-[12.5px] leading-relaxed font-light text-balance text-muted"
            >
              {activeTip}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Location + Real Embedded Google Map with Drifting Watermark */}
      <motion.div
        ref={locationRef}
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative mt-12 pt-4"
      >
        <motion.span
          aria-hidden="true"
          style={{ x: locationWatermarkX }}
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 font-serif text-[48px] leading-none font-light tracking-[0.14em] text-ink/[0.045] uppercase select-none will-change-transform"
        >
          LOCATION
        </motion.span>

        <p className="relative font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          ĐỊA ĐIỂM TỔ CHỨC
        </p>
        <p className="relative mt-2 font-serif text-[24px] leading-snug font-normal text-ink">
          {config.venueName}
        </p>
        <p className="relative mx-auto mt-1 max-w-[300px] text-[12.5px] leading-relaxed font-light text-muted">
          {config.venueAddress}
        </p>

        {/* Sleek 2-Tab Map Switcher: Interactive HUB Campus Map <-> Google Maps */}
        <div className="mt-5 inline-flex items-center rounded-full border border-ink/10 bg-alabaster p-1">
          <button
            type="button"
            onClick={() => setMapView('campus')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-all ${
              mapView === 'campus'
                ? 'bg-obsidian text-white shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Map className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Sơ đồ khuôn viên HUB</span>
          </button>
          <button
            type="button"
            onClick={() => setMapView('google')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-all ${
              mapView === 'google'
                ? 'bg-obsidian text-white shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Google Maps</span>
          </button>
        </div>

        {/* Active Map Panel */}
        <div className="mt-3.5">
          <AnimatePresence mode="wait">
            {mapView === 'campus' ? (
              <motion.div
                key="campus-map"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_CINEMA }}
              >
                <HubCampusMap />
              </motion.div>
            ) : (
              <motion.div
                key="google-map"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_CINEMA }}
                className="overflow-hidden rounded-[10px] border border-ink/10 bg-alabaster shadow-[0_14px_30px_-16px_rgba(26,27,30,0.2)]"
              >
                <iframe
                  title="Bản đồ địa điểm Lễ Tốt Nghiệp"
                  src={config.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[260px] w-full border-0"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sleek Action Buttons: Google Maps + Save Calendar + 360° Campus Tour */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <motion.a
            href={config.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Mở Google Maps</span>
          </motion.a>
          <motion.button
            type="button"
            onClick={() => downloadCeremonyIcs(config)}
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
          >
            <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Lưu vào lịch</span>
          </motion.button>
        </div>

        <motion.a
          href="https://vr360.com.vn/projects/dai-hoc-ngan-hang-tp-hcm/"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.98 }}
          className="cta-sheen mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-[12px] font-medium text-white shadow-[0_12px_24px_-12px_rgba(26,27,30,0.45)] transition-opacity hover:opacity-95"
        >
          <Compass className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
          <span>Tham quan khuôn viên HUB 360°</span>
          <ExternalLink className="h-3 w-3 text-champagne-soft/80" strokeWidth={1.7} />
        </motion.a>
      </motion.div>
    </section>
  )
}
