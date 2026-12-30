import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useScroll,
  useTransform,
  type PanInfo,
} from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { FilmFrame } from '../data/invitation'
import { getDisplayImageSrc, getThumbImageSrc } from '../utils/responsiveImage'
import { playCameraShutter, playQuietPress } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const CARD_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 29,
  mass: 0.8,
} as const

function getCircularOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0
  let diff = (index - active + total) % total
  if (diff > total / 2) diff -= total
  return diff
}

interface DeckPhotoCardProps {
  frame: FilmFrame
  index: number
  total: number
  offset: number
  onSwipeStep: (delta: number) => void
  onOpenLightbox: () => void
}

/**
 * Single unified card component kept mounted across deck positions (-2, -1, 0, +1, +2).
 * Outer motion layer handles smooth fanned slot spring transitions; inner layer handles
 * 60fps one-thumb horizontal drag + natural tilt without ever snapping or flashing.
 */
function DeckPhotoCard({
  frame,
  index,
  total,
  offset,
  onSwipeStep,
  onOpenLightbox,
}: DeckPhotoCardProps) {
  const isFocused = offset === 0
  const absOffset = Math.abs(offset)

  const localDragX = useMotionValue(0)
  const localTilt = useTransform(localDragX, [-180, 0, 180], [-10, 0, 10])
  const draggedEnoughRef = useRef(false)

  // Smoothly settle any residual drag offset back to 0 whenever the card leaves focus
  useEffect(() => {
    if (!isFocused && localDragX.get() !== 0) {
      const controls = animate(localDragX, 0, CARD_SPRING)
      return () => controls.stop()
    }
  }, [isFocused, localDragX])

  const targetX =
    offset === 0
      ? 0
      : offset === 1
        ? 20
        : offset === -1
          ? -20
          : offset > 0
            ? 32
            : -32
  const targetY = offset === 0 ? 0 : absOffset === 1 ? 10 : 18
  const targetRotate =
    offset === 0
      ? 0
      : offset === 1
        ? 3.8
        : offset === -1
          ? -3.8
          : offset > 0
            ? 6.4
            : -6.4
  const targetScale = offset === 0 ? 1 : absOffset === 1 ? 0.93 : 0.87
  const targetOpacity = offset === 0 ? 1 : absOffset === 1 ? 0.96 : 0.52
  const zIndex = offset === 0 ? 30 : absOffset === 1 ? 20 : 10

  const handleDragStart = () => {
    draggedEnoughRef.current = false
  }

  const handleDrag = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (Math.abs(info.offset.x) > 8) {
      draggedEnoughRef.current = true
    }
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const swipedLeft = info.offset.x < -48 || info.velocity.x < -260
    const swipedRight = info.offset.x > 48 || info.velocity.x > 260

    if (swipedLeft) {
      onSwipeStep(1)
    } else if (swipedRight) {
      onSwipeStep(-1)
    } else {
      animate(localDragX, 0, CARD_SPRING)
    }
  }

  return (
    <motion.div
      initial={{
        x: targetX,
        y: targetY + 10,
        scale: targetScale * 0.94,
        rotate: targetRotate,
        opacity: 0,
      }}
      animate={{
        x: targetX,
        y: targetY,
        scale: targetScale,
        rotate: targetRotate,
        opacity: targetOpacity,
      }}
      exit={{
        scale: 0.82,
        opacity: 0,
      }}
      transition={CARD_SPRING}
      style={{ zIndex }}
      className="pointer-events-none absolute inset-x-0 top-1 mx-auto w-[min(344px,calc(100%-36px))] will-change-transform"
    >
      <motion.div
        drag={isFocused ? 'x' : false}
        dragDirectionLock
        dragConstraints={{ left: -210, right: 210 }}
        dragElastic={0.2}
        dragMomentum={false}
        onDragStart={isFocused ? handleDragStart : undefined}
        onDrag={isFocused ? handleDrag : undefined}
        onDragEnd={isFocused ? handleDragEnd : undefined}
        style={{
          x: localDragX,
          rotate: localTilt,
          touchAction: 'pan-y',
        }}
        onClick={() => {
          if (isFocused) {
            if (draggedEnoughRef.current) {
              draggedEnoughRef.current = false
              return
            }
            onOpenLightbox()
          } else {
            onSwipeStep(offset > 0 ? 1 : -1)
          }
        }}
        role="button"
        tabIndex={isFocused ? 0 : -1}
        onKeyDown={(e) => {
          if (!isFocused) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenLightbox()
          } else if (e.key === 'ArrowRight') {
            onSwipeStep(1)
          } else if (e.key === 'ArrowLeft') {
            onSwipeStep(-1)
          }
        }}
        aria-label={
          isFocused
            ? `Ảnh ${index + 1}/${total}: ${frame.caption}. Vuốt ngang để lật ảnh hoặc chạm để phóng to`
            : `Chuyển tới ảnh ${index + 1}: ${frame.caption}`
        }
        className={`group pointer-events-auto rounded-[13px] border border-ink/8 p-2 pb-3 text-left transition-colors duration-200 select-none focus:outline-none ${
          isFocused
            ? 'cursor-grab bg-canvas shadow-[0_20px_40px_-18px_rgba(26,27,30,0.3)] active:cursor-grabbing'
            : 'cursor-pointer bg-alabaster shadow-[0_12px_24px_-16px_rgba(26,27,30,0.2)]'
        }`}
      >
        {/* Crisp 16:9 Widescreen Cinema Photograph */}
        <div className="relative aspect-video w-full overflow-hidden rounded-[8px] bg-alabaster">
          <img
            src={getDisplayImageSrc(frame.src)}
            alt={frame.alt}
            draggable={false}
            loading="eager"
            decoding="async"
            className={`editorial-photo h-full w-full object-cover object-center transition-opacity duration-200 ${
              isFocused ? 'opacity-100' : 'opacity-88'
            }`}
          />

          {/* Delicate 1px editorial inner hairline */}
          {isFocused && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-[4px] border border-white/32"
            />
          )}

          {/* Subtle frame number pill in top-left (solid translucent bg avoids per-frame backdrop-blur jank during drag) */}
          {isFocused && (
            <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-obsidian/78 px-2.5 py-0.5 font-geo text-[9px] font-medium tracking-[0.18em] text-champagne-soft tabular-nums">
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>
          )}

          {/* Crisp expand icon in bottom-right */}
          {isFocused && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 bottom-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-obsidian/78 text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5 text-champagne-soft" />
            </span>
          )}
        </div>

        {/* Museum-Print White Bottom Strip with Caption moving physically with the card */}
        <div className="mt-2.5 px-1">
          <p
            className={`line-clamp-2 min-h-[36px] font-serif text-[14px] leading-[1.35] font-light italic transition-colors duration-200 ${
              isFocused ? 'text-ink' : 'text-muted/65'
            }`}
          >
            “{frame.caption}”
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Compact Pinterest-Inspired Interactive Fanned Editorial Photo Stack ("Our Story"):
 * - Side-fanned museum-print card deck fits cleanly inside a single mobile screen with zero top/bottom bloat
 * - Real-time 60fps one-thumb swipe physics (drag left = next, drag right = prev) + tap peeking cards
 * - Horizontal mini filmstrip thumbnail scrubber for instant jumping across all 10+ memories
 * - Tap the active print for full-screen swipeable Lightbox.
 */
export function KodakFilmStrip() {
  const { config } = useInvitationConfig()
  const frames = config.filmFrames
  const total = frames.length

  const [focusedIdx, setFocusedIdx] = useState<number>(0)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [direction, setDirection] = useState<number>(1)
  const sectionRef = useRef<HTMLElement | null>(null)
  const thumbStripRef = useRef<HTMLDivElement | null>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(sectionProgress, [0, 1], [22, -22])

  const safeFocusedIdx =
    total > 0 ? ((focusedIdx % total) + total) % total : 0

  // Quietly preload lightweight Display WebP cards for neighboring/upcoming slides so rapid swiping never stalls
  useEffect(() => {
    if (typeof window === 'undefined' || frames.length === 0) return
    const timer = window.setTimeout(() => {
      frames.forEach((f) => {
        const img = new window.Image()
        img.decoding = 'async'
        img.src = getDisplayImageSrc(f.src)
      })
    }, 650)
    return () => window.clearTimeout(timer)
  }, [frames])

  // 5-card circular neighborhood (-2, -1, 0, +1, +2) preserving stable unique frame IDs
  const visibleDeck = useMemo(() => {
    if (total === 0) return []
    const items: { frame: FilmFrame; index: number; offset: number }[] = []
    for (let i = 0; i < total; i += 1) {
      const offset = getCircularOffset(i, safeFocusedIdx, total)
      if (Math.abs(offset) <= 2) {
        items.push({ frame: frames[i], index: i, offset })
      }
    }
    return items.sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset))
  }, [frames, total, safeFocusedIdx])

  const stepFocus = (delta: number) => {
    if (total <= 1) return
    setDirection(delta >= 0 ? 1 : -1)
    setFocusedIdx((prev) => (prev + delta + total) % total)
    playQuietPress()
  }

  const jumpToIndex = (idx: number) => {
    if (idx === safeFocusedIdx) return
    setDirection(idx >= safeFocusedIdx ? 1 : -1)
    setFocusedIdx(idx)
    playQuietPress()
  }

  // Smoothly center active thumbnail ONLY inside the horizontal rail (never shifts page scrollY)
  useEffect(() => {
    const strip = thumbStripRef.current
    const activeThumb = thumbRefs.current[safeFocusedIdx]
    if (!strip || !activeThumb) return
    const targetLeft =
      activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    })
  }, [safeFocusedIdx])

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
      aria-label="Câu chuyện thanh xuân — Xấp ảnh kỷ niệm lật tay"
      className="relative overflow-hidden bg-canvas pt-12 pb-14"
    >
      {/* Clean Editorial Header */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mb-5 px-6 text-center"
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
        <p className="relative mx-auto mt-2 max-w-[310px] text-[12.5px] leading-relaxed font-light text-balance text-muted">
          Những mái ấm thanh xuân của {config.graduateName} tại HUB
        </p>
      </motion.header>

      {/* Compact 16:9 Widescreen Side-Fanned Editorial Print Stack */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mx-auto w-full px-3"
      >
        <div className="relative mx-auto h-[274px] w-full max-w-[404px]">
          <AnimatePresence initial={false}>
            {visibleDeck.map(({ frame, index, offset }) => (
              <DeckPhotoCard
                key={frame.id}
                frame={frame}
                index={index}
                total={total}
                offset={offset}
                onSwipeStep={stepFocus}
                onOpenLightbox={() => {
                  setDirection(1)
                  setLightboxIdx(index)
                  playCameraShutter()
                }}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Sleek 16:9 Mini-Thumbnail Filmstrip Scrubber + Prev/Next */}
        <div className="mx-auto mt-2.5 flex max-w-[384px] items-center gap-2">
          <button
            type="button"
            onClick={() => stepFocus(-1)}
            aria-label="Ảnh trước"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-alabaster text-ink transition-colors hover:border-obsidian hover:bg-canvas active:scale-92"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>

          <div
            ref={thumbStripRef}
            className="no-scrollbar relative flex flex-1 items-center gap-1.5 overflow-x-auto px-1 py-1"
          >
            {frames.map((frame, i) => {
              const active = i === safeFocusedIdx
              return (
                <button
                  key={`thumb-${frame.id}`}
                  ref={(el) => {
                    thumbRefs.current[i] = el
                  }}
                  type="button"
                  onClick={() => jumpToIndex(i)}
                  aria-label={`Xem ảnh ${i + 1}: ${frame.caption}`}
                  aria-pressed={active}
                  className={`relative h-8 w-[54px] shrink-0 cursor-pointer overflow-hidden rounded-[5px] transition-transform duration-200 ${
                    active
                      ? 'scale-105 opacity-100 ring-2 ring-obsidian ring-offset-1 ring-offset-canvas'
                      : 'opacity-48 hover:opacity-85'
                  }`}
                >
                  <img
                    src={getThumbImageSrc(frame.src)}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => stepFocus(1)}
            aria-label="Ảnh tiếp theo"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-alabaster text-ink transition-colors hover:border-obsidian hover:bg-canvas active:scale-92"
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </motion.div>

      {/* Swipeable Full-Screen Lightbox across all memories (uncropped 16:9 widescreen) */}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[420px]"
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

              <div className="relative overflow-hidden rounded-[8px] bg-black">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.img
                    key={activeLightboxFrame.id}
                    src={activeLightboxFrame.src}
                    alt={activeLightboxFrame.alt}
                    decoding="async"
                    drag="x"
                    dragDirectionLock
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
                    transition={{ duration: 0.28, ease: EASE_CINEMA }}
                    style={{ touchAction: 'pan-y' }}
                    className="aspect-video max-h-[72dvh] w-full cursor-grab bg-black object-contain shadow-2xl active:cursor-grabbing"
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
