import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type PanInfo,
} from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { playCameraShutter, playQuietPress } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const CHAPTER_TAGS = ['I', 'II', 'III', 'IV', 'V']

/**
 * Interactive Tapered Editorial Lookbook Spine (Pinterest / Kinfolk / Vogue Korea inspired):
 * - Replaces heavy black filmstrip with a luminous alabaster gallery stage
 * - Photos stack seamlessly with sculptural focal-width tapering (active photo blooms wide,
 *   adjacent frames taper gracefully with quiet `[01]`–`[03]` left/right margin rails)
 * - Tap any tapered band to expand it smoothly into focus; tap the active frame (or button)
 *   to launch the swipeable full-screen Lightbox.
 */
export function KodakFilmStrip() {
  const { config } = useInvitationConfig()
  const frames = config.filmFrames
  const total = frames.length

  // Start with the center frame expanded so the tapered diamond silhouette shines immediately
  const [focusedIdx, setFocusedIdx] = useState<number>(() =>
    total >= 3 ? 1 : 0,
  )
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [direction, setDirection] = useState<number>(1)
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(sectionProgress, [0, 1], [22, -22])

  const safeFocusedIdx = Math.min(focusedIdx, Math.max(0, total - 1))
  const currentStoryFrame = frames[safeFocusedIdx]

  const goPrev = () => {
    setDirection(-1)
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + total) % total,
    )
    playCameraShutter()
  }

  const goNext = () => {
    setDirection(1)
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % total))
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
    if (lightboxIdx === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIdx(null)
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIdx, total])

  const activeLightboxFrame =
    lightboxIdx !== null ? frames[lightboxIdx] : null

  return (
    <section
      ref={sectionRef}
      aria-label="Câu chuyện thanh xuân — Bộ sưu tập ảnh tạp chí"
      className="relative overflow-hidden bg-canvas pt-6 pb-16"
    >
      {/* Clean Editorial Header with Gentle Horizontal Parallax Watermark */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mb-6 px-6 text-center"
      >
        <motion.span
          aria-hidden="true"
          style={{ x: watermarkX }}
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 font-serif text-[52px] leading-none font-light tracking-[0.14em] text-ink/[0.04] uppercase select-none will-change-transform"
        >
          MEMORIES
        </motion.span>
        <p className="relative font-geo text-[9.5px] font-medium tracking-[0.3em] text-muted uppercase">
          EDITORIAL ARCHIVE
        </p>
        <h2 className="relative mt-1 font-script text-[50px] leading-none text-champagne">
          Our Story
        </h2>
        <p className="relative mt-1.5 text-[12.5px] font-light text-muted">
          Chạm vào từng khung ảnh để mở rộng câu chuyện bốn năm
        </p>
      </motion.header>

      {/* Luminous Alabaster Magazine Stage — Tapered Focal-Width Spine */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative mx-4 overflow-hidden rounded-[14px] border border-ink/8 bg-[#F4F1EC] px-3 pt-5 pb-5 shadow-[0_20px_44px_-28px_rgba(26,27,30,0.16)]"
      >
        {/* Quiet top magazine coordinates */}
        <div className="mb-4 flex items-center justify-between px-2 font-geo text-[8.5px] font-medium tracking-[0.26em] text-muted/80 uppercase">
          <span>STORY · 2022 – 2026</span>
          <span className="tabular-nums">
            0{safeFocusedIdx + 1} / 0{total}
          </span>
        </div>

        {/* Sculptural Tapered Vertical Photo Spine (seamless zero-gap editorial stack) */}
        <div className="flex flex-col items-center">
          {frames.map((frame, idx) => {
            const distance = Math.abs(idx - safeFocusedIdx)
            const isFocused = distance === 0
            const widthPct =
              distance === 0 ? '78%' : distance === 1 ? '54%' : '38%'
            const heightPx =
              distance === 0 ? 210 : distance === 1 ? 82 : 60

            return (
              <div
                key={frame.id}
                className="relative flex w-full items-center justify-center"
              >
                {/* Quiet Left Margin Rail: [01], [02], [03] */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1 z-10 font-geo text-[8.5px] font-medium tracking-[0.14em] tabular-nums transition-colors duration-300 ${
                    isFocused ? 'text-accent-wine' : 'text-muted/55'
                  }`}
                >
                  [{String(idx + 1).padStart(2, '0')}]
                </span>

                {/* Quiet Right Margin Rail: Chapter Marker */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-1 z-10 font-geo text-[7.5px] font-medium tracking-[0.18em] uppercase transition-colors duration-300 ${
                    isFocused ? 'text-ink/80' : 'text-muted/45'
                  }`}
                >
                  {CHAPTER_TAGS[idx] ?? `0${idx + 1}`}
                </span>

                {/* Animated Tapered Photo Band */}
                <motion.button
                  type="button"
                  layout
                  animate={{
                    width: widthPct,
                    height: heightPx,
                  }}
                  transition={{
                    duration: 0.56,
                    ease: EASE_CINEMA,
                  }}
                  onClick={() => {
                    if (isFocused) {
                      setDirection(1)
                      setLightboxIdx(idx)
                      playCameraShutter()
                    } else {
                      setFocusedIdx(idx)
                      playQuietPress()
                    }
                  }}
                  aria-label={
                    isFocused
                      ? `Phóng to ảnh: ${frame.caption}`
                      : `Mở rộng khung ảnh ${idx + 1}: ${frame.caption}`
                  }
                  className={`group relative z-20 block cursor-pointer overflow-hidden bg-stage focus:outline-none ${
                    isFocused
                      ? 'z-30 shadow-[0_18px_36px_-18px_rgba(26,27,30,0.42)]'
                      : 'opacity-88 hover:opacity-100'
                  }`}
                >
                  <motion.img
                    src={frame.src}
                    alt={frame.alt}
                    animate={{
                      scale: isFocused ? 1 : 1.07,
                      filter: isFocused
                        ? 'saturate(1.03) brightness(1)'
                        : 'saturate(0.7) brightness(0.92)',
                    }}
                    transition={{ duration: 0.6, ease: EASE_CINEMA }}
                    className="h-full w-full object-cover object-center"
                  />

                  {/* Delicate 1px editorial viewfinder hairline on the expanded hero frame */}
                  <AnimatePresence>
                    {isFocused && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="pointer-events-none absolute inset-2.5 border border-white/40"
                      />
                    )}
                  </AnimatePresence>

                  {/* Subtle corner expand cue only on active focal frame */}
                  {isFocused && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 flex h-7 w-7 items-center justify-center rounded-full bg-obsidian/65 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-105"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5 text-champagne-soft" />
                    </span>
                  )}
                </motion.button>
              </div>
            )
          })}
        </div>

        {/* Clean Editorial Caption Placard Beneath the Tapered Spine */}
        {currentStoryFrame && (
          <div className="mt-5 border-t border-ink/8 px-2 pt-4 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStoryFrame.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.28, ease: EASE_CINEMA }}
              >
                <p className="font-serif text-[16.5px] leading-snug font-light italic text-ink">
                  “{currentStoryFrame.caption}”
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Minimal chapter step dots + quick fullscreen button */}
            <div className="mt-3.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {frames.map((f, i) => (
                  <button
                    key={`dot-${f.id}`}
                    type="button"
                    onClick={() => {
                      setFocusedIdx(i)
                      playQuietPress()
                    }}
                    aria-label={`Chọn ảnh ${i + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      i === safeFocusedIdx
                        ? 'w-5 bg-obsidian'
                        : 'w-1.5 bg-ink/20 hover:bg-champagne'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setDirection(1)
                  setLightboxIdx(safeFocusedIdx)
                  playCameraShutter()
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-geo text-[9.5px] font-medium tracking-[0.18em] text-muted uppercase transition-colors hover:text-ink"
              >
                <span>Phóng to</span>
                <ArrowUpRight className="h-3 w-3 text-champagne" />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Swipeable Full-Screen Lightbox */}
      <AnimatePresence>
        {activeLightboxFrame && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxFrame.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightboxIdx(null)}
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
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-geo text-[11px] font-medium tracking-[0.22em] text-champagne-soft tabular-nums">
                  0{lightboxIdx + 1} / 0{total}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Đóng ảnh"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              <div className="relative overflow-hidden rounded-[6px] bg-black">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.img
                    key={activeLightboxFrame.id}
                    src={activeLightboxFrame.src}
                    alt={activeLightboxFrame.alt}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={handleDragEnd}
                    initial={{
                      opacity: 0,
                      x: direction > 0 ? 36 : -36,
                      scale: 0.97,
                    }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      x: direction > 0 ? -36 : 36,
                      scale: 0.97,
                    }}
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

              <p className="mt-4 text-center font-serif text-[16px] font-light italic text-white/95">
                “{activeLightboxFrame.caption}”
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
