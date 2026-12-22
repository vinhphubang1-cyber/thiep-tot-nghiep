import { useEffect, useMemo, useRef, useState } from 'react'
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
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

/**
 * Interactive 5-Band Sculptural Tapered Lookbook Spine supporting 10+ curated photos:
 * - Always maintains the iconic Pinterest diamond silhouette (36% -> 56% -> 78% -> 56% -> 36%)
 *   so 10 photos never bloat page height
 * - Tap any upper/lower tapered band, swipe the focal photo, or tap the 01–10 editorial index
 *   to glide smoothly across all memories; tap the focal hero photo for full-screen Lightbox.
 */
export function KodakFilmStrip() {
  const { config } = useInvitationConfig()
  const frames = config.filmFrames
  const total = frames.length

  const [focusedIdx, setFocusedIdx] = useState<number>(() =>
    total >= 5 ? 2 : total >= 3 ? 1 : 0,
  )
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [direction, setDirection] = useState<number>(1)
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(sectionProgress, [0, 1], [22, -22])

  const safeFocusedIdx =
    total > 0 ? ((focusedIdx % total) + total) % total : 0
  const currentStoryFrame = frames[safeFocusedIdx]

  // Build the 5-band diamond window centered on safeFocusedIdx (wraps seamlessly for >=5 photos)
  const visibleWindow = useMemo(() => {
    if (total === 0) return []
    if (total <= 5) {
      return frames.map((frame, index) => ({
        frame,
        index,
        offset: index - safeFocusedIdx,
      }))
    }
    return [-2, -1, 0, 1, 2].map((offset) => {
      const index = (safeFocusedIdx + offset + total) % total
      return {
        frame: frames[index],
        index,
        offset,
      }
    })
  }, [frames, total, safeFocusedIdx])

  const stepFocus = (delta: number) => {
    if (total <= 1) return
    setDirection(delta >= 0 ? 1 : -1)
    setFocusedIdx((prev) => (prev + delta + total) % total)
    playQuietPress()
  }

  const goPrevLightbox = () => {
    setDirection(-1)
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + total) % total,
    )
    playCameraShutter()
  }

  const goNextLightbox = () => {
    setDirection(1)
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % total))
    playCameraShutter()
  }

  const handleHeroDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -42 || info.velocity.x < -260) {
      stepFocus(1)
    } else if (info.offset.x > 42 || info.velocity.x > 260) {
      stepFocus(-1)
    }
  }

  const handleLightboxDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      goNextLightbox()
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      goPrevLightbox()
    }
  }

  useEffect(() => {
    if (lightboxIdx === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIdx(null)
      if (event.key === 'ArrowLeft') goPrevLightbox()
      if (event.key === 'ArrowRight') goNextLightbox()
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
          Chạm khung ảnh hoặc vuốt ngang để lật trọn {total} khoảnh khắc thanh
          xuân
        </p>
      </motion.header>

      {/* Luminous Alabaster Magazine Stage — 5-Band Sculptural Tapered Diamond Spine */}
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
            {String(safeFocusedIdx + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </span>
        </div>

        {/* Sculptural 5-Band Tapered Vertical Spine (seamless Pinterest diamond geometry) */}
        <div className="flex flex-col items-center">
          {visibleWindow.map(({ frame, index, offset }) => {
            const absOffset = Math.abs(offset)
            const isFocused = absOffset === 0
            const widthPct =
              absOffset === 0 ? '78%' : absOffset === 1 ? '56%' : '36%'
            const heightPx =
              absOffset === 0 ? 206 : absOffset === 1 ? 62 : 42

            return (
              <div
                key={`slot-${offset}`}
                className="relative flex w-full items-center justify-center"
              >
                {/* Quiet Left Margin Rail: [01]..[10] */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1 z-10 font-geo text-[8.5px] font-medium tracking-[0.14em] tabular-nums transition-colors duration-300 ${
                    isFocused ? 'text-accent-wine' : 'text-muted/55'
                  }`}
                >
                  [{String(index + 1).padStart(2, '0')}]
                </span>

                {/* Quiet Right Margin Rail: Roman Numeral */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-1.5 z-10 font-serif text-[10px] italic transition-colors duration-300 ${
                    isFocused ? 'text-ink/85' : 'text-muted/45'
                  }`}
                >
                  {ROMAN_NUMERALS[index] ?? String(index + 1)}
                </span>

                {/* Tapered Photo Band */}
                <motion.button
                  type="button"
                  style={{ width: widthPct, height: heightPx }}
                  drag={isFocused ? 'x' : false}
                  dragConstraints={isFocused ? { left: 0, right: 0 } : undefined}
                  dragElastic={0.22}
                  onDragEnd={isFocused ? handleHeroDragEnd : undefined}
                  onClick={() => {
                    if (isFocused) {
                      setDirection(1)
                      setLightboxIdx(index)
                      playCameraShutter()
                    } else {
                      setDirection(offset > 0 ? 1 : -1)
                      setFocusedIdx(index)
                      playQuietPress()
                    }
                  }}
                  aria-label={
                    isFocused
                      ? `Phóng to ảnh ${index + 1}: ${frame.caption}`
                      : `Chuyển tới ảnh ${index + 1}: ${frame.caption}`
                  }
                  className={`group relative z-20 block cursor-pointer overflow-hidden bg-stage transition-all duration-300 focus:outline-none ${
                    isFocused
                      ? 'z-30 cursor-grab shadow-[0_18px_36px_-18px_rgba(26,27,30,0.42)] active:cursor-grabbing'
                      : 'opacity-86 hover:opacity-100'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`${frame.id}-${frame.src}`}
                      src={frame.src}
                      alt={frame.alt}
                      initial={{
                        opacity: 0.45,
                        scale: isFocused ? 1.04 : 1.1,
                      }}
                      animate={{
                        opacity: 1,
                        scale: isFocused ? 1 : 1.07,
                        filter: isFocused
                          ? 'saturate(1.03) brightness(1)'
                          : 'saturate(0.72) brightness(0.92)',
                      }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.34, ease: EASE_CINEMA }}
                      draggable={false}
                      className="h-full w-full object-cover object-center select-none"
                    />
                  </AnimatePresence>

                  {/* Delicate 1px editorial viewfinder hairline on the expanded hero frame */}
                  {isFocused && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2.5 border border-white/40"
                    />
                  )}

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

        {/* Clean Editorial Caption Placard + 01–10 Quick Number Rail */}
        {currentStoryFrame && (
          <div className="mt-5 border-t border-ink/8 px-1.5 pt-4 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStoryFrame.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.25, ease: EASE_CINEMA }}
              >
                <p className="min-h-[42px] font-serif text-[16px] leading-snug font-light italic text-ink">
                  “{currentStoryFrame.caption}”
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Compact Prev / 01..10 Number Strip / Next + Fullscreen */}
            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => stepFocus(-1)}
                aria-label="Ảnh trước"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-canvas text-ink transition-colors hover:border-obsidian"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="no-scrollbar flex items-center gap-1 overflow-x-auto px-1">
                {frames.map((f, i) => {
                  const active = i === safeFocusedIdx
                  return (
                    <button
                      key={`idx-${f.id}`}
                      type="button"
                      onClick={() => {
                        setDirection(i >= safeFocusedIdx ? 1 : -1)
                        setFocusedIdx(i)
                        playQuietPress()
                      }}
                      aria-label={`Xem ảnh ${i + 1}`}
                      className={`h-6 min-w-[24px] shrink-0 cursor-pointer rounded-full px-1.5 font-geo text-[9.5px] font-medium tabular-nums transition-colors ${
                        active
                          ? 'bg-obsidian text-champagne-soft'
                          : 'text-muted hover:bg-canvas hover:text-ink'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => stepFocus(1)}
                aria-label="Ảnh tiếp theo"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-canvas text-ink transition-colors hover:border-obsidian"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2.5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setDirection(1)
                  setLightboxIdx(safeFocusedIdx)
                  playCameraShutter()
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-geo text-[9.5px] font-medium tracking-[0.18em] text-muted uppercase transition-colors hover:text-ink"
              >
                <span>Xem toàn màn hình</span>
                <ArrowUpRight className="h-3 w-3 text-champagne" />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Swipeable Full-Screen Lightbox across all 10 photos */}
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
                  {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                  {String(total).padStart(2, '0')}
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
                    onDragEnd={handleLightboxDragEnd}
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
                  onClick={goPrevLightbox}
                  aria-label="Ảnh trước"
                  className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={goNextLightbox}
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
