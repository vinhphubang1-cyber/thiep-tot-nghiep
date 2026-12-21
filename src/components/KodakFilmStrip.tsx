import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { FILM_FRAMES, type FilmFrame } from '../data/invitation'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const SPROCKET_COUNT = 26

export function KodakFilmStrip() {
  const [selectedFrame, setSelectedFrame] = useState<FilmFrame | null>(null)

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
        className="relative mb-8 px-6 text-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 font-serif text-[52px] leading-none tracking-[0.14em] text-ink/[0.04] uppercase select-none"
        >
          MEMORIES
        </span>
        <p className="relative font-geo text-[9.5px] font-medium tracking-[0.3em] text-champagne uppercase">
          ANALOG LOOKBOOK
        </p>
        <h2 className="relative mt-2 font-serif text-[28px] leading-tight text-ink">
          Thước phim kỷ niệm
        </h2>
        <p className="relative mt-1.5 text-[13px] font-light text-muted">
          Bốn năm thanh xuân lưu lại trên từng khung hình
        </p>
      </motion.header>

      {/* Authentic Dark KODAK PORTRA 400 Film Strip (Signature CineLove Gallery) */}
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

        {/* 3 Stacked Analog Film Frames */}
        <div className="space-y-6 px-8">
          {FILM_FRAMES.map((frame, idx) => (
            <motion.figure
              key={frame.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.85,
                delay: idx * 0.08,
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
                onClick={() => setSelectedFrame(frame)}
                aria-label={`Phóng to ảnh: ${frame.caption}`}
                className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[2px] bg-black focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne-soft"
              >
                <img
                  src={frame.src}
                  alt={frame.alt}
                  className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {/* Soft bottom cinema subtitle veil */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                />
                <span className="pointer-events-none absolute inset-x-3 bottom-2.5 text-center font-sans text-[12.5px] leading-snug font-light text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {frame.caption}
                </span>
              </button>
            </motion.figure>
          ))}
        </div>

        {/* Bottom film edge code */}
        <div className="mt-5 flex items-center justify-between px-9 font-geo text-[8.5px] font-medium tracking-[0.24em] text-champagne-soft/65 uppercase">
          <span>SAFETY FILM 5063</span>
          <span>15 · 08 · 2027</span>
        </div>
      </div>

      {/* Minimalist Tap-to-Zoom Lightbox */}
      <AnimatePresence>
        {selectedFrame && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedFrame.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedFrame(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[400px]"
            >
              <button
                type="button"
                onClick={() => setSelectedFrame(null)}
                aria-label="Đóng ảnh"
                className="absolute -top-11 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
              <img
                src={selectedFrame.src}
                alt={selectedFrame.alt}
                className="w-full rounded-[4px] object-cover shadow-2xl"
              />
              <p className="mt-3.5 text-center font-sans text-[14px] font-light text-white/90">
                {selectedFrame.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
