import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarPlus,
  Check,
  Copy,
  Heart,
  Link2,
  MessageSquareHeart,
  X,
} from 'lucide-react'
import QRCode from 'qrcode'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { GuestbookWish } from '../data/invitation'
import {
  fetchReactionCountsFromDb,
  incrementReactionInDb,
} from '../lib/rsvpApi'
import { downloadCeremonyIcs } from '../utils/calendar'
import { fireChampagneBurst } from '../utils/confetti'
import {
  buildPersonalizedInviteUrl,
  generateInviteCode,
} from '../utils/inviteLink'

interface FloatingActionBarProps {
  guestName: string
  inviteCode?: string
  wishes: GuestbookWish[]
  onOpenRsvp: () => void
}

interface FloatingHeart {
  id: number
  driftX: number
}

const BASE_CHEERS = 48

/**
 * Signature CineLove floating glassmorphic action bar:
 * - Collapsible live wish ticker
 * - RSVP trigger
 * - Champagne foil confetti + floating hearts + live celebration counter
 * - Save .ics calendar
 * - Personalized Invite Link & Mini QR generator popover (?to=...)
 */
export function FloatingActionBar({
  guestName,
  inviteCode,
  wishes,
  onOpenRsvp,
}: FloatingActionBarProps) {
  const { config } = useInvitationConfig()
  const [showBubbles, setShowBubbles] = useState(true)
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false)
  const [activeWishIndex, setActiveWishIndex] = useState(0)
  const [hearts, setHearts] = useState<FloatingHeart[]>([])
  const [cheerCount, setCheerCount] = useState<number>(BASE_CHEERS)
  const [showCheerBadge, setShowCheerBadge] = useState(false)

  useEffect(() => {
    let active = true
    void fetchReactionCountsFromDb().then(({ heartCheers }) => {
      if (active) setCheerCount(heartCheers)
    })
    return () => {
      active = false
    }
  }, [])
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [shareTargetName, setShareTargetName] = useState(guestName)
  const [customShareCode, setCustomShareCode] = useState(() =>
    generateInviteCode(),
  )
  const [shareQrUrl, setShareQrUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const heartIdRef = useRef(0)
  const cheerTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setShareTargetName(guestName)
  }, [guestName])

  const activeShareCode =
    shareTargetName.trim() === guestName.trim() && inviteCode?.trim()
      ? inviteCode.trim()
      : customShareCode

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

  const buildPersonalizedUrl = (name: string): string => {
    if (typeof window === 'undefined') return ''
    const base = window.location.origin + window.location.pathname
    return buildPersonalizedInviteUrl(base, name, activeShareCode)
  }

  const personalizedShareUrl = buildPersonalizedUrl(shareTargetName)

  useEffect(() => {
    if (!isShareOpen || !personalizedShareUrl) return
    let cancelled = false
    QRCode.toDataURL(personalizedShareUrl, {
      width: 112,
      margin: 1,
      color: {
        dark: '#1E1F23',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setShareQrUrl(dataUrl)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isShareOpen, personalizedShareUrl])

  const handleCelebrateHeart = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const originX = (rect.left + rect.width / 2) / window.innerWidth
    const originY = (rect.top + rect.height / 2) / window.innerHeight
    fireChampagneBurst(originX, originY)

    heartIdRef.current += 1
    const id = heartIdRef.current
    const driftX = (id % 2 === 0 ? 1 : -1) * (8 + ((id * 17) % 26))
    setHearts((prev) => [...prev.slice(-10), { id, driftX }])
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item.id !== id))
    }, 1150)

    setCheerCount((prev) => prev + 1)
    void incrementReactionInDb('heart_cheers').then((dbCount) => {
      if (typeof dbCount === 'number') {
        setCheerCount(dbCount)
      }
    })

    setShowCheerBadge(true)
    if (cheerTimerRef.current !== null) {
      window.clearTimeout(cheerTimerRef.current)
    }
    cheerTimerRef.current = window.setTimeout(() => {
      setShowCheerBadge(false)
    }, 2400)
  }

  const handleCopyPersonalizedLink = async () => {
    try {
      if (navigator.clipboard && personalizedShareUrl) {
        await navigator.clipboard.writeText(personalizedShareUrl)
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
      {/* Personalized Share Link & Live QR Generator Popover */}
      <AnimatePresence>
        {isShareOpen && (
          <motion.div
            role="region"
            aria-label="Tạo link mời cá nhân hóa theo tên"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto mb-2.5 rounded-[14px] border border-ink/10 bg-canvas/96 p-4 text-left text-ink shadow-[0_18px_42px_-14px_rgba(26,27,30,0.34)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-geo text-[9px] font-medium tracking-[0.24em] text-champagne uppercase">
                  PERSONAL INVITE LINK
                </p>
                <p className="mt-0.5 text-[13px] font-medium text-ink">
                  Tạo link mời riêng theo tên khách
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsShareOpen(false)}
                aria-label="Đóng hộp tạo link"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-alabaster text-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={shareTargetName}
                  onChange={(e) => setShareTargetName(e.target.value)}
                  placeholder="Gõ tên bạn bè (VD: Minh Anh)..."
                  aria-label="Tên người nhận link mời"
                  className="w-full rounded-[8px] border border-ink/15 bg-alabaster/80 px-3 py-2 text-[13px] text-ink placeholder:text-muted/60 focus:border-champagne focus:bg-canvas focus:outline-none"
                />
                <p className="truncate font-geo text-[10.5px] font-light text-muted">
                  {personalizedShareUrl}
                </p>
                <button
                  type="button"
                  onClick={handleCopyPersonalizedLink}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-obsidian px-3.5 py-2 font-geo text-[10.5px] font-medium tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-champagne-soft"
                        strokeWidth={2}
                      />
                      <span>Đã sao chép link!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
                      <span>Sao chép link mời</span>
                    </>
                  )}
                </button>
              </div>

              {shareQrUrl && (
                <div className="shrink-0 rounded-[8px] border border-ink/10 bg-canvas p-1.5 shadow-sm">
                  <img
                    src={shareQrUrl}
                    alt="Mã QR đường link mời cá nhân hóa"
                    className="block h-[76px] w-[76px]"
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transient Live Celebration Counter Badge when Heart is tapped */}
      <AnimatePresence>
        {showCheerBadge && !isShareOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="mb-2 flex justify-end pr-16"
          >
            <span className="rounded-full border border-champagne-soft/45 bg-obsidian/85 px-3 py-1 font-geo text-[10.5px] font-medium text-champagne-soft shadow-md backdrop-blur-md tabular-nums">
              {cheerCount} lời chúc mừng đã gửi
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Live Floating Wish Toast Bubble (glides in smoothly after Hero) */}
      <AnimatePresence>
        {showBubbles && hasScrolledPastHero && currentWish && !isShareOpen && (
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
                className="max-w-[310px] cursor-pointer truncate rounded-full border border-white/50 bg-obsidian/74 px-3.5 py-1.5 text-left text-[11.5px] text-white/95 shadow-md backdrop-blur-md"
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
          onClick={() => {
            setIsShareOpen(false)
            onOpenRsvp()
          }}
          className="flex flex-1 cursor-pointer items-center gap-2 rounded-full bg-white/14 px-4 py-2.5 text-left text-[12px] font-normal text-white/95 transition-colors hover:bg-white/22"
        >
          <MessageSquareHeart
            className="h-3.5 w-3.5 shrink-0 text-champagne-soft"
            strokeWidth={1.7}
          />
          <span className="truncate">Xác nhận & ký lưu bút...</span>
        </button>

        {/* Champagne Confetti + Floating Heart Celebration Button */}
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
            aria-label="Thả tim & pháo kim tuyến chúc mừng"
            title="Thả tim chúc mừng"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-champagne-soft transition-colors hover:bg-white/22 active:scale-90"
          >
            <Heart className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Save Calendar (.ics) Button */}
        <button
          type="button"
          onClick={() => downloadCeremonyIcs(config)}
          aria-label="Lưu vào lịch"
          title="Lưu vào lịch (.ics)"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white/90 transition-colors hover:bg-white/22 active:scale-92"
        >
          <CalendarPlus className="h-4 w-4" strokeWidth={1.6} />
        </button>

        {/* Personalized Share Link & QR Generator Toggle */}
        <button
          type="button"
          onClick={() =>
            setIsShareOpen((prev) => {
              if (!prev) {
                setCustomShareCode(generateInviteCode())
              }
              return !prev
            })
          }
          aria-expanded={isShareOpen}
          aria-label="Tạo link mời cá nhân hóa"
          title="Tạo link mời theo tên"
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors active:scale-92 ${
            isShareOpen
              ? 'bg-champagne text-white'
              : 'bg-white/12 text-white/90 hover:bg-white/22'
          }`}
        >
          <Link2 className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  )
}
