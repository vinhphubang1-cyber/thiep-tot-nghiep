import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Feather, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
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

/**
 * Compact horizontal swipe Modern Editorial Guestbook Wall displaying friends' wishes,
 * zoomable throwback photos, and real handwritten signatures without taking vertical space.
 */
export function GuestbookWall({ wishes, onWriteWish }: GuestbookWallProps) {
  const { config } = useInvitationConfig()
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])
  const rafRef = useRef<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomPhoto, setZoomPhoto] = useState<{
    src: string
    author: string
  } | null>(null)

  const visibleWishes = useMemo(
    () =>
      wishes.filter(
        (item) =>
          !item.hidden &&
          Boolean(
            item.message?.trim() ||
              item.photoDataUrl?.trim() ||
              item.signatureDataUrl?.trim(),
          ),
      ),
    [wishes],
  )

  const topWishId = visibleWishes[0]?.id ?? ''
  const prevTopWishIdRef = useRef(topWishId)

  // Smoothly scroll back to the newest card when a fresh wish is submitted
  useEffect(() => {
    if (topWishId && prevTopWishIdRef.current && topWishId !== prevTopWishIdRef.current) {
      scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
      setActiveIndex(0)
    }
    prevTopWishIdRef.current = topWishId
  }, [topWishId])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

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
        <p className="mx-auto mt-1 max-w-[295px] text-[12.5px] font-light text-muted">
          {visibleWishes.length > 1
            ? `${visibleWishes.length} lời chúc đã gửi tới ${config.graduateName} · Vuốt ngang để xem`
            : visibleWishes.length === 1
              ? `1 lời chúc đã được gửi tới ${config.graduateName}`
              : `Hãy là người đầu tiên gửi lời chúc mừng tới ${config.graduateName} nhé`}
        </p>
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
            className="no-scrollbar flex snap-x snap-mandatory items-stretch gap-3.5 overflow-x-auto px-6 pt-1 pb-3 text-left"
          >
            {visibleWishes.map((item, idx) => {
              const formattedDate = formatWishDate(item.createdAt)
              const isSingle = visibleWishes.length === 1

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
                          className="h-[184px] w-full rounded-[7px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </button>
                    )}

                    {/* Wish Text */}
                    {item.message?.trim() && (
                      <div className="relative">
                        <span
                          aria-hidden="true"
                          className="font-serif text-[24px] leading-none text-champagne/70 select-none"
                        >
                          “
                        </span>
                        <p className="-mt-1.5 text-[13.5px] leading-[1.66] font-normal whitespace-pre-line text-ink/92">
                          {item.message.trim()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Author + Date + Handwritten Signature pinned cleanly at bottom */}
                  <div
                    className={`mt-4 flex items-end justify-between gap-2.5 ${
                      item.message?.trim() || item.photoDataUrl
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
            className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-[#141518]/92 px-5 py-8 backdrop-blur-md"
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
    </section>
  )
}
