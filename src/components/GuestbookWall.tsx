import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Feather, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { GuestbookWish } from '../data/invitation'

interface GuestbookWallProps {
  wishes: GuestbookWish[]
  onWriteWish: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const INITIAL_VISIBLE = 4
const PAGE_STEP = 6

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

/**
 * Public Modern Editorial Guestbook Wall displaying friends' wishes,
 * attached throwback photos (tap to zoom), and real handwritten signatures.
 */
export function GuestbookWall({ wishes, onWriteWish }: GuestbookWallProps) {
  const { config } = useInvitationConfig()
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE)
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

  const displayedWishes = visibleWishes.slice(0, visibleCount)
  const remainingCount = Math.max(0, visibleWishes.length - visibleCount)

  return (
    <section
      id="guestbook-wall"
      aria-label="Sổ lưu bút lời chúc từ mọi người"
      className="relative bg-canvas px-6 pt-14 pb-10 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          YEARBOOK WISHES
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          Sổ lưu bút từ mọi người
        </h2>
        <p className="mx-auto mt-1 max-w-[290px] text-[12.5px] font-light text-muted">
          {visibleWishes.length > 0
            ? `${visibleWishes.length} lời chúc đã được gửi tới ${config.graduateName}`
            : `Hãy là người đầu tiên gửi lời chúc mừng tới ${config.graduateName} nhé`}
        </p>
      </motion.header>

      {visibleWishes.length === 0 ? (
        <div className="mt-6 rounded-[14px] border border-dashed border-ink/15 bg-alabaster/60 px-6 py-8 text-center">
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
        <div className="mt-6 space-y-3.5 text-left">
          {displayedWishes.map((item, idx) => {
            const formattedDate = formatWishDate(item.createdAt)
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx * 0.05, 0.2),
                  ease: EASE_CINEMA,
                }}
                className="overflow-hidden rounded-[14px] border border-ink/10 bg-alabaster/70 p-4.5 shadow-[0_14px_30px_-24px_rgba(30,31,35,0.2)]"
              >
                {/* Optional Throwback Photo (tap to view full image) */}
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
                    className="group mb-3.5 block w-full cursor-zoom-in overflow-hidden rounded-[10px] border border-ink/8 bg-canvas p-1.5 shadow-2xs"
                  >
                    <img
                      src={item.photoDataUrl}
                      alt={`Ảnh kỷ niệm từ ${item.author}`}
                      loading="lazy"
                      decoding="async"
                      className="max-h-[240px] w-full rounded-[7px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </button>
                )}

                {/* Wish Text */}
                {item.message?.trim() && (
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="font-serif text-[26px] leading-none text-champagne/70 select-none"
                    >
                      “
                    </span>
                    <p className="-mt-2 text-[13.5px] leading-[1.7] font-normal whitespace-pre-line text-ink/92">
                      {item.message.trim()}
                    </p>
                  </div>
                )}

                {/* Author + Date + Handwritten Signature */}
                <div
                  className={`flex items-end justify-between gap-3 ${
                    item.message?.trim() || item.photoDataUrl
                      ? 'mt-3.5 border-t border-ink/8 pt-3'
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
                      className="h-10 max-w-[132px] shrink-0 object-contain object-right opacity-90 mix-blend-multiply"
                    />
                  )}
                </div>
              </motion.article>
            )
          })}

          {/* Expand / Collapse Controls */}
          {visibleWishes.length > INITIAL_VISIBLE && (
            <div className="flex justify-center pt-2">
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_STEP)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/18 bg-canvas px-4.5 py-2 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-alabaster"
                >
                  <span>Xem thêm lời chúc ({remainingCount})</span>
                  <ChevronDown className="h-3.5 w-3.5 text-champagne" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-4 py-2 text-[12px] font-medium text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  <span>Thu gọn sổ lưu bút</span>
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
              )}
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
