import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Feather, X } from 'lucide-react'
import type { GuestbookWish } from '../data/invitation'

interface GuestbookWallProps {
  wishes: GuestbookWish[]
  onWriteWish: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

function formatWishDate(iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(date)
  } catch {
    return ''
  }
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0')
}

interface WishMessagePreviewProps {
  message: string
  onExpand: () => void
}

/**
 * Displays up to 3 lines of a wish message and automatically reveals a subtle
 * "Xem thêm" trigger whenever the content overflows 3 rendered lines.
 */
function WishMessagePreview({ message, onExpand }: WishMessagePreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const textRef = useRef<HTMLParagraphElement | null>(null)
  const lastWidthRef = useRef(0)
  const [isTruncated, setIsTruncated] = useState(false)

  useLayoutEffect(() => {
    const container = containerRef.current
    const el = textRef.current
    if (!container || !el) return

    let active = true
    const measure = () => {
      if (!active || !textRef.current) return
      const target = textRef.current
      const clampedHeight = target.getBoundingClientRect().height
      if (clampedHeight <= 0) return

      const prevDisplay = target.style.display
      const prevClamp = target.style.getPropertyValue('-webkit-line-clamp')
      target.style.display = 'block'
      target.style.setProperty('-webkit-line-clamp', 'unset')
      const fullHeight = target.getBoundingClientRect().height
      target.style.display = prevDisplay
      if (prevClamp) {
        target.style.setProperty('-webkit-line-clamp', prevClamp)
      } else {
        target.style.removeProperty('-webkit-line-clamp')
      }

      // 6px threshold avoids false positives from subpixel metrics while catching any 4th line (~22px)
      setIsTruncated(fullHeight - clampedHeight > 6)
    }

    lastWidthRef.current = container.clientWidth
    measure()

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        const nextWidth = container.clientWidth
        if (Math.abs(nextWidth - lastWidthRef.current) > 1) {
          lastWidthRef.current = nextWidth
          measure()
        }
      })
      ro.observe(container)
    } else {
      window.addEventListener('resize', measure)
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {})
    }

    return () => {
      active = false
      if (ro) {
        ro.disconnect()
      } else {
        window.removeEventListener('resize', measure)
      }
    }
  }, [message])

  return (
    <div ref={containerRef} className="relative">
      <span
        aria-hidden="true"
        className="font-serif text-[24px] leading-none text-champagne/70 select-none"
      >
        “
      </span>
      <p
        ref={textRef}
        onClick={isTruncated ? onExpand : undefined}
        className={`-mt-1.5 line-clamp-3 text-[13.5px] leading-[1.64] font-normal whitespace-pre-line text-ink/92 ${
          isTruncated ? 'cursor-pointer' : ''
        }`}
      >
        {message}
      </p>
      {isTruncated && (
        <button
          type="button"
          onClick={onExpand}
          className="mt-1.5 inline-flex cursor-pointer items-center font-geo text-[11.5px] font-medium tracking-[0.02em] text-champagne underline decoration-champagne/45 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          Xem thêm
        </button>
      )}
    </div>
  )
}

/**
 * Compact horizontal swipe Modern Editorial Guestbook Wall displaying friends' wishes,
 * zoomable throwback photos, and real handwritten signatures without taking vertical space.
 */
export function GuestbookWall({ wishes, onWriteWish }: GuestbookWallProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])
  const rafRef = useRef<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedWish, setSelectedWish] = useState<GuestbookWish | null>(null)
  const [zoomPhoto, setZoomPhoto] = useState<{
    src: string
    author: string
  } | null>(null)

  const visibleWishes = useMemo(() => {
    const filtered = wishes.filter(
      (item) =>
        !item.hidden &&
        Boolean(
          item.message?.trim() ||
            item.photoDataUrl?.trim() ||
            item.signatureDataUrl?.trim(),
        ),
    )

    // Display wishes with attached photos first, then text-only wishes (newest-first within each group)
    const withPhoto: GuestbookWish[] = []
    const textOnly: GuestbookWish[] = []
    for (const item of filtered) {
      if (item.photoDataUrl?.trim()) {
        withPhoto.push(item)
      } else {
        textOnly.push(item)
      }
    }
    return [...withPhoto, ...textOnly]
  }, [wishes])

  const newestWishId = wishes[0]?.id ?? ''
  const prevNewestWishIdRef = useRef(newestWishId)

  // Smoothly scroll to a newly submitted wish card (whether it lands in the photo or text group)
  useEffect(() => {
    if (
      newestWishId &&
      prevNewestWishIdRef.current &&
      newestWishId !== prevNewestWishIdRef.current
    ) {
      const targetIdx = visibleWishes.findIndex(
        (item) => item.id === newestWishId,
      )
      if (targetIdx >= 0) {
        const scroller = scrollerRef.current
        const card = cardRefs.current[targetIdx]
        if (scroller && card) {
          const targetLeft =
            card.offsetLeft - (scroller.clientWidth - card.offsetWidth) / 2
          scroller.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: 'smooth',
          })
        }
        setActiveIndex(targetIdx)
      }
    }
    prevNewestWishIdRef.current = newestWishId
  }, [newestWishId, visibleWishes])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  // Close topmost overlay on Escape & prevent background page scroll while modal is open
  useEffect(() => {
    if (!selectedWish && !zoomPhoto) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (zoomPhoto) {
        setZoomPhoto(null)
      } else if (selectedWish) {
        setSelectedWish(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedWish, zoomPhoto])

  const syncActiveIndexFromScroll = () => {
    const scroller = scrollerRef.current
    if (!scroller || visibleWishes.length <= 1) return
    const center = scroller.scrollLeft + scroller.clientWidth / 2
    let closestIdx = 0
    let minDist = Infinity
    for (let i = 0; i < visibleWishes.length; i += 1) {
      const card = cardRefs.current[i]
      if (!card) continue
      const cardCenter = card.offsetLeft + card.offsetWidth / 2
      const dist = Math.abs(cardCenter - center)
      if (dist < minDist) {
        minDist = dist
        closestIdx = i
      }
    }
    setActiveIndex(closestIdx)
  }

  const handleScroll = () => {
    if (rafRef.current !== null) return
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null
      syncActiveIndexFromScroll()
    })
  }

  const scrollToCard = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(visibleWishes.length - 1, targetIdx))
    const scroller = scrollerRef.current
    const card = cardRefs.current[clamped]
    if (!scroller || !card) return
    const targetLeft =
      card.offsetLeft - (scroller.clientWidth - card.offsetWidth) / 2
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    })
    setActiveIndex(clamped)
  }

  const clampedActive = Math.min(
    activeIndex,
    Math.max(0, visibleWishes.length - 1),
  )

  const selectedDate = selectedWish ? formatWishDate(selectedWish.createdAt) : ''

  const overlays = (
    <>
      {/* Single-Card Editorial Wish Popup */}
      <AnimatePresence>
        {selectedWish && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Lời chúc từ ${selectedWish.author}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedWish(null)}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-[#141518]/58 px-5 py-7 backdrop-blur-[4px]"
          >
            <motion.article
              initial={{ scale: 0.94, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 8, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[82dvh] w-full max-w-[388px] flex-col overflow-hidden rounded-[18px] border border-ink/10 bg-canvas text-left shadow-[0_24px_64px_-20px_rgba(20,21,24,0.45)]"
            >
              {/* Top Close Bar */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/8 bg-canvas px-5 pt-4 pb-3">
                <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
                  LỜI CHÚC LƯU BÚT
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedWish(null)}
                  aria-label="Đóng lời chúc"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-alabaster text-ink/75 transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              {/* Full Scrollable Wish Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                {selectedWish.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setZoomPhoto({
                        src: selectedWish.photoDataUrl!,
                        author: selectedWish.author,
                      })
                    }
                    aria-label={`Phóng to ảnh kỷ niệm của ${selectedWish.author}`}
                    className="group mb-4 block w-full cursor-zoom-in overflow-hidden rounded-[11px] border border-ink/8 bg-alabaster/70 p-1.5 shadow-2xs"
                  >
                    <img
                      src={selectedWish.photoDataUrl}
                      alt={`Ảnh kỷ niệm từ ${selectedWish.author}`}
                      className="max-h-[240px] w-full rounded-[8px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </button>
                )}

                {selectedWish.message?.trim() && (
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="font-serif text-[28px] leading-none text-champagne/75 select-none"
                    >
                      “
                    </span>
                    <p className="-mt-2 text-[14px] leading-[1.74] font-normal whitespace-pre-line text-ink/92">
                      {selectedWish.message.trim()}
                    </p>
                  </div>
                )}
              </div>

              {/* Author + Date + Handwritten Signature Footer */}
              <div className="flex shrink-0 items-end justify-between gap-3 border-t border-ink/8 bg-alabaster/60 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-serif text-[19px] leading-snug font-normal italic text-ink">
                    — {selectedWish.author}
                  </p>
                  {selectedDate && (
                    <p className="mt-0.5 font-geo text-[10.5px] tracking-[0.1em] text-muted/85 tabular-nums">
                      {selectedDate}
                    </p>
                  )}
                </div>

                {selectedWish.signatureDataUrl && (
                  <img
                    src={selectedWish.signatureDataUrl}
                    alt={`Chữ ký tay của ${selectedWish.author}`}
                    className="h-10 max-w-[136px] shrink-0 object-contain object-right opacity-90 mix-blend-multiply"
                  />
                )}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Lightbox for Throwback Guestbook Photos */}
      <AnimatePresence>
        {zoomPhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Ảnh kỷ niệm từ ${zoomPhoto.author}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setZoomPhoto(null)}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#141518]/92 px-5 py-8 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              aria-label="Đóng ảnh"
              className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_CINEMA }}
              src={zoomPhoto.src}
              alt={`Ảnh kỷ niệm từ ${zoomPhoto.author}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[75dvh] max-w-full rounded-[12px] object-contain shadow-2xl"
            />
            <p className="mt-3 font-serif text-[16px] italic text-white/90">
              Ảnh kỷ niệm gửi từ {zoomPhoto.author}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )

  return (
    <section
      id="guestbook-wall"
      aria-label="Sổ lưu bút lời chúc từ mọi người"
      className="relative overflow-hidden bg-canvas pt-14 pb-10 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="px-6"
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          YEARBOOK WISHES
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          Sổ lưu bút từ mọi người
        </h2>
      </motion.header>

      {visibleWishes.length === 0 ? (
        <div className="mx-6 mt-6 rounded-[14px] border border-dashed border-ink/15 bg-alabaster/60 px-6 py-8 text-center">
          <Feather
            className="mx-auto h-5 w-5 text-champagne"
            strokeWidth={1.6}
          />
          <p className="mt-2.5 text-[13px] font-light text-muted">
            Chưa có lời chúc nào trên sổ lưu bút.
          </p>
          <button
            type="button"
            onClick={onWriteWish}
            className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full border border-ink/20 bg-canvas px-4 py-2 text-[11.5px] font-medium text-ink transition-colors hover:border-ink hover:bg-obsidian hover:text-white"
          >
            Viết lời chúc đầu tiên
          </button>
        </div>
      ) : (
        <div className="mt-5">
          {/* Horizontal Snap-Scroll Editorial Rail */}
          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            className="no-scrollbar flex snap-x snap-mandatory items-start gap-3.5 overflow-x-auto px-6 pt-1 pb-3 text-left"
          >
            {visibleWishes.map((item, idx) => {
              const formattedDate = formatWishDate(item.createdAt)
              const isSingle = visibleWishes.length === 1
              const trimmedMessage = item.message?.trim() ?? ''

              return (
                <article
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el
                  }}
                  className={`flex shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[14px] border border-ink/10 bg-alabaster/75 p-4 shadow-[0_14px_28px_-22px_rgba(30,31,35,0.22)] ${
                    isSingle ? 'w-full' : 'w-[286px] sm:w-[296px]'
                  }`}
                >
                  <div>
                    {/* Optional Throwback Photo (tap to zoom fullscreen) */}
                    {item.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setZoomPhoto({
                            src: item.photoDataUrl!,
                            author: item.author,
                          })
                        }
                        aria-label={`Xem ảnh kỷ niệm của ${item.author}`}
                        className="group mb-3 block w-full cursor-zoom-in overflow-hidden rounded-[10px] border border-ink/8 bg-canvas p-1 shadow-2xs"
                      >
                        <img
                          src={item.photoDataUrl}
                          alt={`Ảnh kỷ niệm từ ${item.author}`}
                          loading="lazy"
                          decoding="async"
                          className="h-[152px] w-full rounded-[7px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </button>
                    )}

                    {/* Wish Text (clamped to 3 lines + Xem thêm trigger when truncated) */}
                    {trimmedMessage && (
                      <WishMessagePreview
                        message={trimmedMessage}
                        onExpand={() => setSelectedWish(item)}
                      />
                    )}
                  </div>

                  {/* Author + Date + Handwritten Signature pinned cleanly at bottom */}
                  <div
                    className={`mt-3.5 flex items-end justify-between gap-2.5 ${
                      trimmedMessage || item.photoDataUrl
                        ? 'border-t border-ink/8 pt-3'
                        : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif text-[17px] leading-snug font-normal italic text-ink">
                        — {item.author}
                      </p>
                      {formattedDate && (
                        <p className="mt-0.5 font-geo text-[10px] tracking-[0.1em] text-muted/80 tabular-nums">
                          {formattedDate}
                        </p>
                      )}
                    </div>

                    {item.signatureDataUrl && (
                      <img
                        src={item.signatureDataUrl}
                        alt={`Chữ ký tay của ${item.author}`}
                        loading="lazy"
                        className="h-9 max-w-[122px] shrink-0 object-contain object-right opacity-90 mix-blend-multiply"
                      />
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          {/* Subtle Navigation & Counter Strip when >= 2 wishes */}
          {visibleWishes.length > 1 && (
            <div className="mt-2 flex items-center justify-center gap-3 px-6">
              <button
                type="button"
                onClick={() => scrollToCard(clampedActive - 1)}
                disabled={clampedActive === 0}
                aria-label="Lời chúc trước"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-canvas text-ink transition-colors hover:border-ink disabled:cursor-default disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>

              <span className="font-geo text-[11px] font-medium tracking-[0.16em] text-muted tabular-nums">
                {padTwo(clampedActive + 1)} / {padTwo(visibleWishes.length)}
              </span>

              <button
                type="button"
                onClick={() => scrollToCard(clampedActive + 1)}
                disabled={clampedActive >= visibleWishes.length - 1}
                aria-label="Lời chúc tiếp theo"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-canvas text-ink transition-colors hover:border-ink disabled:cursor-default disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>
          )}
        </div>
      )}

      {typeof document !== 'undefined' ? createPortal(overlays, document.body) : null}
    </section>
  )
}
