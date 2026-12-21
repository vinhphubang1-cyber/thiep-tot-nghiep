import { useEffect, useRef, useState, type MouseEvent } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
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
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number | null>(null)
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 30, active: false })

  const timelineRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 88%', 'end 68%'],
  })
  const timelineScaleY = useTransform(timelineProgress, [0, 1], [0.05, 1])

  // Gentle 3D tactile tilt on desktop hover
  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24 })
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24 })

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownParts(EVENT_TICKET.startIso))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  const handleCardMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = (event.clientX - rect.left) / rect.width
    const ny = (event.clientY - rect.top) / rect.height
    rawRotateY.set((nx - 0.5) * 4.5)
    rawRotateX.set((0.5 - ny) * 3.5)
    setSheenPos({ x: nx * 100, y: ny * 100, active: true })
  }

  const handleCardMouseLeave = () => {
    rawRotateX.set(0)
    rawRotateY.set(0)
    setSheenPos((prev) => ({ ...prev, active: false }))
  }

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
      aria-label="Tấm vé tham dự buổi lễ"
      style={{ perspective: 1100 }}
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
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative mx-auto w-full border border-academic-navy/15 bg-[#FFFDF9] shadow-[0_18px_38px_-18px_rgba(27,42,74,0.18),0_4px_12px_-4px_rgba(31,36,45,0.08)]"
      >
        {/* Subtle specular daylight reflection following cursor across paper ticket */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: sheenPos.active ? 1 : 0,
            background: `radial-gradient(circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(200, 155, 60, 0.09) 0%, rgba(255, 253, 249, 0) 58%)`,
          }}
        />

        {/* UPPER TICKET SECTION: Date, Countdown, Venue & Scroll-Linked Timeline */}
        <div className="relative px-6 pt-7 pb-6">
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

          {/* Compact 3-milestone Timeline with scroll-linked ink connector */}
          <div
            ref={timelineRef}
            className="relative mt-6 border-t border-academic-navy/12 pt-5"
          >
            {/* Scroll-drawn vertical hairline track between timestamps and copy */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-7 bottom-2 left-[52px] w-[1px] bg-academic-navy/10"
            >
              <motion.span
                style={{ scaleY: timelineScaleY }}
                className="block h-full w-full origin-top bg-stamp-red/55"
              />
            </div>

            <ol className="space-y-4 text-left">
              {EVENT_TICKET.timeline.map((item) => (
                <li
                  key={item.time}
                  className="grid grid-cols-[44px_1fr] items-baseline gap-5"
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
          <span className="pointer-events-none absolute top-1/2 -left-[15px] h-7 w-[14px] -translate-y-1/2 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>

          {/* Right die-cut semicircular notch matching #F4EFE6 background */}
          <span className="pointer-events-none absolute top-1/2 -right-[13px] h-6 w-6 -translate-y-1/2 overflow-hidden rounded-full border border-academic-navy/15 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>
          <span className="pointer-events-none absolute top-1/2 -right-[15px] h-7 w-[14px] -translate-y-1/2 bg-paper-stock">
            <span className="paper-grain block h-full w-full opacity-45 mix-blend-multiply" />
          </span>
        </div>

        {/* LOWER TICKET STUB: Interactive Dresscode Pantone Fabric Swatches */}
        <div className="relative px-6 pt-4 pb-7 text-left">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12.5px] font-medium tracking-[0.03em] text-ink-muted">
              {EVENT_TICKET.dresscodeHeading}
            </p>
            <span className="text-[11px] font-normal text-ink-muted/75">
              Chạm màu để xem gợi ý
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {EVENT_TICKET.dresscodeSwatches.map((swatch, idx) => {
              const isSelected = selectedSwatchIdx === idx
              return (
                <motion.button
                  key={swatch.hex}
                  type="button"
                  onClick={() =>
                    setSelectedSwatchIdx((prev) => (prev === idx ? null : idx))
                  }
                  aria-pressed={isSelected}
                  whileTap={{ scale: 0.96 }}
                  className={`cursor-pointer border bg-[#FFFDF9] p-1.5 pb-2 text-center transition-all duration-200 ${
                    isSelected
                      ? 'border-academic-navy shadow-[0_6px_14px_-8px_rgba(27,42,74,0.3)]'
                      : 'border-academic-navy/12 hover:border-academic-navy/40'
                  }`}
                >
                  <div
                    className="fabric-linen-weave aspect-[4/3] w-full rounded-[3px] ring-1 ring-inset ring-academic-navy/10"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11.5px] font-medium text-ink-primary/85">
                    {swatch.name}
                  </p>
                </motion.button>
              )
            })}
          </div>

          <div className="mt-4 min-h-[44px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={selectedSwatchIdx ?? 'default'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="text-[13px] leading-[1.65] font-normal text-balance text-ink-muted"
              >
                {activeTip}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </motion.article>
    </section>
  )
}
