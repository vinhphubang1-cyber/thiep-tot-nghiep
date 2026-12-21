import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type PanInfo,
} from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { FilmFrame } from '../data/invitation'
import { playCameraShutter } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const SPROCKET_COUNT = 26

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
    offset: ['start end', 'end start'],
  })

  // Crisp 35mm cinema zoom & vertical pan as frame travels across viewport
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.16, 1.03, 1.1])
  const imgY = useTransform(scrollYProgress, [0, 1], [-12, 12])
  const initialTilt = idx % 2 === 0 ? -1.4 : 1.4

  return (
    <motion.figure
      ref={frameRef}
      initial={{ opacity: 0, y: 28, rotate: initialTilt }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.9,
        delay: idx * 0.08,
        ease: EASE_CINEMA,
      }}
      className="group"
    >
      <div className="mb-1.5 flex items-center justify-between px-0.5 font-geo text-[8px] tracking-[0.22em] text-champagne-soft/75">
        <span>▸ {frame.frameCode}</span>
        <span>35MM</span>
      </div>

      <motion.button
        type="button"
        onClick={onSelect}
        whileHover={{ scale: 1.012 }}
        whileTap={{ scale: 0.985 }}
        aria-label={`Phóng to ảnh: ${frame.caption}`}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[2px] bg-black ring-1 ring-white/10 transition-shadow hover:ring-champagne-soft/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne-soft"
      >
        <motion.div
          initial={{ clipPath: 'inset(10% 0% 10% 0%)' }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.95, ease: EASE_CINEMA }}
          className="h-full w-full"
        >
          {/* Darkroom silver-halide exposure reveal: warm overexposed blur -> crisp 35mm color */}
          <motion.img
            src={frame.src}
            alt={frame.alt}
            style={{ scale: imgScale, y: imgY }}
            initial={{
              filter: 'brightness(1.36) contrast(0.84) sepia(0.32) blur(3.5px)',
            }}
            whileInView={{
              filter: 'brightness(1) contrast(1.02) sepia(0) blur(0px)',
            }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.2, ease: EASE_CINEMA }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
        />
        <span className="pointer-events-none absolute inset-x-3 bottom-2.5 text-center font-sans text-[12.5px] leading-snug font-light text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-0.5">
          {frame.caption}
        </span>
      </motion.button>
    </motion.figure>
  )
}

export function KodakFilmStrip() {
  const { config } = useInvitationConfig()
  const frames = config.filmFrames
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [direction, setDirection] = useState<number>(1)
  const sectionRef = useRef<HTMLElement | null>(null)
  const filmRollRef = useRef<HTMLDivElement | null>(null)
  const total = frames.length

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(sectionProgress, [0, 1], [26, -26])

  const { scrollYProgress: rollProgress } = useScroll({
    target: filmRollRef,
    offset: ['start end', 'end start'],
  })
  const sprocketShiftY = useTransform(rollProgress, [0, 1], [-18, 18])

  const goPrev = () => {
    setDirection(-1)
    setSelectedIdx((prev) => (prev === null ? null : (prev - 1 + total) % total))
    playCameraShutter()
  }

  const goNext = () => {
    setDirection(1)
    setSelectedIdx((prev) => (prev === null ? null : (prev + 1) % total))
    playCameraShutter()
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      goNext()
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      goPrev()
    }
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

  const activeFrame = selectedIdx !== null ? frames[selectedIdx] : null

  return (
    <section
      ref={sectionRef}
      aria-label="Dải phim kỷ niệm"
      className="relative overflow-hidden bg-canvas pt-4 pb-16"
    >
      {/* Editorial Section Header with Scroll-Drifting Watermark */}
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mb-6 px-6 text-center"
      >
        <motion.span
          aria-hidden="true"
          style={{ x: watermarkX }}
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 font-serif text-[52px] leading-none font-light tracking-[0.14em] text-ink/[0.045] uppercase select-none will-change-transform"
        >
          MEMORIES
        </motion.span>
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

      {/* Seamless Editorial Marquee Strip above Film Roll */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-ink/8 bg-alabaster/80 py-2"
      >
        <div className="animate-editorial-marquee font-geo text-[9px] font-medium tracking-[0.28em] whitespace-nowrap text-muted uppercase">
          <span className="pr-4">{config.filmMarqueeText}</span>
          <span className="pr-4">{config.filmMarqueeText}</span>
          <span className="pr-4">{config.filmMarqueeText}</span>
          <span className="pr-4">{config.filmMarqueeText}</span>
        </div>
      </div>

      {/* Authentic Dark KODAK PORTRA 400 Film Strip with Scroll-Tracking Sprockets & 35mm Light Leak */}
      <div
        ref={filmRollRef}
        className="relative w-full overflow-hidden bg-obsidian py-7 text-white"
      >
        {/* Organic 35mm Warm Amber/Champagne Analog Light Leak drifting along film edge */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: [0.16, 0.32, 0.14, 0.26, 0.16],
            y: ['0%', '14%', '-6%', '8%', '0%'],
          }}
          transition={{
            duration: 13,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -top-10 -right-12 h-72 w-56 rounded-full blur-[44px]"
          style={{
            background:
              'radial-gradient(circle, rgba(212,146,74,0.45) 0%, rgba(184,151,104,0.22) 48%, rgba(184,151,104,0) 100%)',
          }}
        />
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: [0.12, 0.24, 0.1, 0.22, 0.12],
            y: ['0%', '-12%', '6%', '0%'],
          }}
          transition={{
            duration: 16,
            delay: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -bottom-10 -left-14 h-64 w-52 rounded-full blur-[46px]"
          style={{
            background:
              'radial-gradient(circle, rgba(168,84,66,0.36) 0%, rgba(184,151,104,0.16) 55%, rgba(184,151,104,0) 100%)',
          }}
        />
        {/* Left & Right Perforated Film Sprocket Rails gliding subtly with scroll */}
        <motion.div
          aria-hidden="true"
          style={{ y: sprocketShiftY }}
          className="pointer-events-none absolute inset-y-0 left-2.5 flex flex-col justify-between py-2 will-change-transform"
        >
          {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
            <span
              key={`sprocket-l-${i}`}
              className="block h-[11px] w-[8px] rounded-[2px] bg-white/85"
            />
          ))}
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ y: sprocketShiftY }}
          className="pointer-events-none absolute inset-y-0 right-2.5 flex flex-col justify-between py-2 will-change-transform"
        >
          {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
            <span
              key={`sprocket-r-${i}`}
              className="block h-[11px] w-[8px] rounded-[2px] bg-white/85"
            />
          ))}
        </motion.div>

        {/* Top film edge code */}
        <div className="mb-4 flex items-center justify-between px-9 font-geo text-[8.5px] font-medium tracking-[0.26em] text-champagne-soft/75 uppercase">
          <span>KODAK PORTRA 400</span>
          <span>CLASS OF 2026</span>
        </div>

        {/* 3 Stacked Scroll-Zoom Analog Film Frames */}
        <div className="space-y-6 px-8">
          {frames.map((frame, idx) => (
            <ScrollZoomFilmFrame
              key={frame.id}
              frame={frame}
              idx={idx}
              onSelect={() => {
                setDirection(1)
                setSelectedIdx(idx)
                playCameraShutter()
              }}
            />
          ))}
        </div>

        {/* Bottom film edge code */}
        <div className="mt-5 flex items-center justify-between px-9 font-geo text-[8.5px] font-medium tracking-[0.24em] text-champagne-soft/65 uppercase">
          <span>SAFETY FILM 5063</span>
          <span>{config.dateDots}</span>
        </div>
      </div>

      {/* Swipeable Prev/Next Lightbox with 1/3 Counter */}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE_CINEMA }}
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

              {/* Photo Stage with Swipe Drag + Prev/Next controls */}
              <div className="relative overflow-hidden rounded-[6px] bg-black">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.img
                    key={activeFrame.id}
                    src={activeFrame.src}
                    alt={activeFrame.alt}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={handleDragEnd}
                    initial={{ opacity: 0, x: direction > 0 ? 36 : -36, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: direction > 0 ? -36 : 36, scale: 0.97 }}
                    transition={{ duration: 0.3, ease: EASE_CINEMA }}
                    className="aspect-[4/3] w-full cursor-grab object-cover shadow-2xl active:cursor-grabbing"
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
              <p className="mt-1.5 text-center font-geo text-[9.5px] tracking-[0.2em] text-white/45 uppercase">
                Vuốt ngang hoặc bấm mũi tên để xem tiếp
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
