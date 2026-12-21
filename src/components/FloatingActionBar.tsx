import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarPlus, Check, Heart, Link2, MessageSquareHeart, X } from 'lucide-react'
import type { GuestbookWish } from '../data/invitation'
import { downloadCeremonyIcs } from '../utils/calendar'

interface FloatingActionBarProps {
  wishes: GuestbookWish[]
  onOpenRsvp: () => void
}

interface FloatingHeart {
  id: number
  driftX: number
}

/**
 * Signature CineLove floating glassmorphic action bar + collapsible live wish ticker.
 */
export function FloatingActionBar({
  wishes,
  onOpenRsvp,
}: FloatingActionBarProps) {
  const [showBubbles, setShowBubbles] = useState(true)
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false)
  const [activeWishIndex, setActiveWishIndex] = useState(0)
  const [hearts, setHearts] = useState<FloatingHeart[]>([])
  const [copied, setCopied] = useState(false)
  const heartIdRef = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      setHasScrolledPastHero(window.scrollY > 120)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setActiveWishIndex(0)
  }, [wishes.length])

  useEffect(() => {
    if (!showBubbles || wishes.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveWishIndex((prev) => (prev + 1) % wishes.length)
    }, 4400)
    return () => window.clearInterval(timer)
  }, [showBubbles, wishes.length])

  const handleCelebrateHeart = () => {
    heartIdRef.current += 1
    const id = heartIdRef.current
    const driftX = (id % 2 === 0 ? 1 : -1) * (8 + ((id * 17) % 24))
    setHearts((prev) => [...prev.slice(-10), { id, driftX }])
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item.id !== id))
    }, 1150)
  }

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.location.href) {
        await navigator.clipboard.writeText(window.location.href)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  const currentWish = wishes[activeWishIndex]

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] px-3.5 pb-4">
      {/* Collapsible Live Floating Wish Toast Bubble (glides in smoothly after Hero) */}
      <AnimatePresence>
        {showBubbles && hasScrolledPastHero && currentWish && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-auto mb-2.5 flex items-center justify-between gap-2"
          >
            <AnimatePresence mode="wait">
              <motion.button
                key={currentWish.id}
                type="button"
                onClick={onOpenRsvp}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="max-w-[310px] cursor-pointer truncate rounded-full border border-white/50 bg-obsidian/68 px-3.5 py-1.5 text-left text-[11.5px] text-white/95 shadow-md backdrop-blur-md"
              >
                <span className="font-medium text-champagne-soft">
                  {currentWish.author}:
                </span>{' '}
                <span className="font-light">{currentWish.message}</span>
              </motion.button>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setShowBubbles(false)}
              aria-label="Ẩn bong bóng lời chúc"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-obsidian/55 text-white/80 backdrop-blur-md hover:bg-obsidian/80 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glassmorphic Bottom Control Pill Bar */}
      <div className="pointer-events-auto relative flex items-center gap-2 rounded-full border border-white/45 bg-obsidian/78 p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.4)] backdrop-blur-lg">
        {/* Main RSVP & Guestbook Pill Trigger */}
        <button
          type="button"
          onClick={onOpenRsvp}
          className="flex flex-1 cursor-pointer items-center gap-2 rounded-full bg-white/14 px-4 py-2.5 text-left text-[12px] font-normal text-white/95 transition-colors hover:bg-white/22"
        >
          <MessageSquareHeart
            className="h-3.5 w-3.5 shrink-0 text-champagne-soft"
            strokeWidth={1.7}
          />
          <span className="truncate">Xác nhận & gửi lời chúc...</span>
        </button>

        {/* Subtle Floating Heart Celebration Button */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 h-0 w-0 -translate-x-1/2 overflow-visible"
          >
            <AnimatePresence>
              {hearts.map((h) => (
                <motion.span
                  key={h.id}
                  initial={{ x: -8, y: 0, scale: 0.6, opacity: 0 }}
                  animate={{
                    x: -8 + h.driftX,
                    y: -115,
                    scale: 1.05,
                    opacity: [0, 1, 0.85, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="absolute text-champagne-soft drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
                >
                  <Heart className="h-4 w-4 fill-champagne-soft" />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={handleCelebrateHeart}
            aria-label="Thả tim chúc mừng"
            title="Thả tim chúc mừng"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-champagne-soft transition-colors hover:bg-white/22 active:scale-92"
          >
            <Heart className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Save Calendar (.ics) Button */}
        <button
          type="button"
          onClick={downloadCeremonyIcs}
          aria-label="Lưu vào lịch"
          title="Lưu vào lịch (.ics)"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white/90 transition-colors hover:bg-white/22 active:scale-92"
        >
          <CalendarPlus className="h-4 w-4" strokeWidth={1.6} />
        </button>

        {/* Copy Share Link Button */}
        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Sao chép liên kết thiệp"
          title={copied ? 'Đã sao chép liên kết' : 'Sao chép liên kết'}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white/90 transition-colors hover:bg-white/22 active:scale-92"
        >
          {copied ? (
            <Check className="h-4 w-4 text-champagne-soft" strokeWidth={2} />
          ) : (
            <Link2 className="h-4 w-4" strokeWidth={1.6} />
          )}
        </button>
      </div>
    </div>
  )
}
