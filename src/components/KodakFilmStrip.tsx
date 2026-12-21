import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { FILM_FRAMES, type FilmFrame } from '../data/invitation'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const SPROCKET_COUNT = 26
const MARQUEE_TEXT =
  'CLASS OF 2026  ·  GRADUATION MEMORIES  ·  ANALOG 35MM  ·  15.08.2027  ·  '

function ScrollZoomFilmFrame({
  frame,
  idx,
  onSelect,
}: {
  frame: FilmFrame
  idx: number
  onSelect: () => void
}) {
  const frameRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'center center'],
  })
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1])

  return (
    <motion.figure
      ref={frameRef}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.85,
        delay: idx * 0.06,
        ease: EASE_CINEMA,
      }}
      className="group"
    >
      <div className="mb-1.5 flex items-center justify-between px-0.5 font-geo text-[8px] tracking-[0.22em] text-champagne-soft/65">
        <span>▸ {frame.frameCode}</span>
        <span>35MM</span>
      </div>

      <button
        type="button"
        onClick={onSelect}
        aria-label={`Phóng to ảnh: ${frame.caption}`}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[2px] bg-black focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne-soft"
      >
        <motion.img
          src={frame.src}
          alt={frame.alt}
          style={{ scale: imgScale }}
          className="editorial-photo h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
        />
        <span className="pointer-events-none absolute inset-x-3 bottom-2.5 text-center font-sans text-[12.5px] leading-snug font-light text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
          {frame.caption}
        </span>
      </button>
    </motion.figure>
  )
}

export function KodakFilmStrip() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const total = FILM_FRAMES.length

  const goPrev = () => {
    setSelectedIdx((prev) => (prev === null ? null : (prev - 1 + total) % total))
  }

  const goNext = () => {
    setSelectedIdx((prev) => (prev === null ? null : (prev + 1) % total))
  }

  useEffect(() => {
    if (selectedIdx === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedIdx(null)
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIdx])

  const activeFrame = selectedIdx !== null ? FILM_FRAMES[selectedIdx] : null

  return (
    <section
      aria-label="Dải phim kỷ niệm"
      className="relative bg-canvas pt-4 pb-16"
    >
      {/* Editorial Section Header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="relative mb-6 px-6 text-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 font-serif text-[52px] leading-none font-light tracking-[0.14em] text-ink/[0.04] uppercase select-none"
        >
          MEMORIES
        </span>
        <p className="relative font-geo text-[9.5px] font-medium tracking-[0.3em] text-muted uppercase">
          ANALOG LOOKBOOK
        </p>
        <h2 className="relative mt-1 font-script text-[50px] leading-none text-champagne">
          Our Story
        </h2>
        <p className="relative mt-1.5 text-[13px] font-light text-muted">
          Bốn năm thanh xuân lưu lại trên từng khung hình
        </p>
      </motion.header>

      {/* Slow Seamless Editorial Marquee Strip above Film Roll */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-ink/8 bg-alabaster/75 py-2"
      >
        <div className="animate-editorial-marquee font-geo text-[9px] font-medium tracking-[0.28em] whitespace-nowrap text-muted uppercase">
          <span className="pr-4">{MARQUEE_TEXT}</span>
          <span className="pr-4">{MARQUEE_TEXT}</span>
          <span className="pr-4">{MARQUEE_TEXT}</span>
          <span className="pr-4">{MARQUEE_TEXT}</span>
        </div>
      </div>

      {/* Authentic Dark KODAK PORTRA 400 Film Strip */}
      <div className="relative w-full overflow-hidden bg-obsidian py-7 text-white">
        {/* Left & Right Perforated Film Sprocket Rails */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 left-2.5 flex flex-col justify-between"
        >
          {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
            <span
              key={`sprocket-l-${i}`}
              className="block h-[11px] w-[8px] rounded-[2px] bg-white/85"
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 right-2.5 flex flex-col justify-between"
        >
          {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
            <span
              key={`sprocket-r-${i}`}
              className="block h-[11px] w-[8px] rounded-[2px] bg-white/85"
            />
          ))}
        </div>

        {/* Top film edge code */}
        <div className="mb-4 flex items-center justify-between px-9 font-geo text-[8.5px] font-medium tracking-[0.26em] text-champagne-soft/75 uppercase">
          <span>KODAK PORTRA 400</span>
          <span>CLASS OF 2026</span>
        </div>

        {/* 3 Stacked Scroll-Zoom Analog Film Frames */}
        <div className="space-y-6 px-8">
          {FILM_FRAMES.map((frame, idx) => (
            <ScrollZoomFilmFrame
              key={frame.id}
              frame={frame}
              idx={idx}
              onSelect={() => setSelectedIdx(idx)}
            />
          ))}
        </div>

        {/* Bottom film edge code */}
        <div className="mt-5 flex items-center justify-between px-9 font-geo text-[8.5px] font-medium tracking-[0.24em] text-champagne-soft/65 uppercase">
          <span>SAFETY FILM 5063</span>
          <span>15 · 08 · 2027</span>
        </div>
      </div>

      {/* Minimalist Prev/Next Lightbox with 1/3 Counter */}
      <AnimatePresence>
        {activeFrame && selectedIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeFrame.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[400px]"
            >
              {/* Top Bar: Counter (1 / 3) + Close */}
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-geo text-[11px] font-medium tracking-[0.22em] text-champagne-soft tabular-nums">
                  {selectedIdx + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Đóng ảnh"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              {/* Photo Stage with Prev/Next controls */}
              <div className="relative overflow-hidden rounded-[6px] bg-black">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeFrame.id}
                    src={activeFrame.src}
                    alt={activeFrame.alt}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.28, ease: EASE_CINEMA }}
                    className="aspect-[4/3] w-full object-cover shadow-2xl"
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Ảnh trước"
                  className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Ảnh tiếp theo"
                  className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>

              <p className="mt-4 text-center font-sans text-[13.5px] font-light text-white/90">
                {activeFrame.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
