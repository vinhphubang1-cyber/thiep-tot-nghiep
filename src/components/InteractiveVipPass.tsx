import { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion'
import { CalendarCheck2, Download, Sparkles } from 'lucide-react'
import QRCode from 'qrcode'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { RsvpSubmission } from '../lib/rsvpApi'
import {
  applyGuestSessionToConfig,
  type GuestInviteSession,
} from '../utils/guestSession'
import { buildPersonalizedInviteUrl } from '../utils/inviteLink'
import { downloadGuestTicketPng } from '../utils/ticketCanvas'

interface InteractiveVipPassProps {
  guestName: string
  inviteCode?: string
  guestSession?: GuestInviteSession
  savedRsvp: RsvpSubmission | null
  onOpenRsvp: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Interactive 3D Matte-Obsidian & Champagne Gold-Foil VIP Pass.
 * Tilts dynamically in 3D perspective on mouse/touch drag with live specular foil sheen.
 */
export function InteractiveVipPass({
  guestName,
  inviteCode,
  guestSession = 'all',
  savedRsvp,
  onOpenRsvp,
}: InteractiveVipPassProps) {
  const { config: rawConfig } = useInvitationConfig()
  const config = useMemo(
    () => applyGuestSessionToConfig(rawConfig, guestSession),
    [rawConfig, guestSession],
  )
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const [isInteracting, setIsInteracting] = useState(false)
  const verifiedCode = inviteCode?.trim() || ''

  const displayName = savedRsvp?.guestName || guestName
  const ticketCode = savedRsvp?.ticketCode || 'VIP · 26'

  // Smooth spring physics for 3D card tilt + specular light position
  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)
  const rawGlareX = useMotionValue(50)
  const rawGlareY = useMotionValue(35)

  const rotateX = useSpring(rawRotateX, { stiffness: 210, damping: 22 })
  const rotateY = useSpring(rawRotateY, { stiffness: 210, damping: 22 })
  const glareX = useSpring(rawGlareX, { stiffness: 180, damping: 24 })
  const glareY = useSpring(rawGlareY, { stiffness: 180, damping: 24 })

  const foilGlare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(232,217,191,0.34) 0%, rgba(184,151,104,0.12) 32%, rgba(26,27,30,0) 68%)`
  const foilBorderSheen = useMotionTemplate`linear-gradient(${glareX}deg, rgba(232,217,191,0.62) 0%, rgba(184,151,104,0.2) 48%, rgba(232,217,191,0.55) 100%)`

  useEffect(() => {
    if (typeof window === 'undefined') return
    const base = window.location.origin + window.location.pathname
    const qrUrl = verifiedCode
      ? buildPersonalizedInviteUrl(base, displayName, verifiedCode)
      : base

    let cancelled = false
    QRCode.toDataURL(qrUrl, {
      width: 112,
      margin: 1,
      color: {
        dark: '#E8D9BF',
        light: '#1A1B1E',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [displayName, verifiedCode])

  const updateTiltFromClientPoint = (clientX: number, clientY: number) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))

    rawRotateY.set((px - 0.5) * 24)
    rawRotateX.set((0.5 - py) * 18)
    rawGlareX.set(px * 100)
    rawGlareY.set(py * 100)
  }

  const handleResetTilt = () => {
    setIsInteracting(false)
    rawRotateX.set(0)
    rawRotateY.set(0)
    rawGlareX.set(50)
    rawGlareY.set(35)
  }

  const handleQuickDownload = async () => {
    if (isDownloading) return
    setIsDownloading(true)
    try {
      const payload: RsvpSubmission = savedRsvp ?? {
        id: 'preview-pass',
        ticketCode: 'VIP · 26',
        guestName: displayName,
        status: 'attending',
        guestsCount: 1,
        wish: '',
        submittedAt: new Date().toISOString(),
      }
      await downloadGuestTicketPng(payload, config)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <section
      aria-label="Thẻ mời tốt nghiệp 3D ép kim cá nhân hóa"
      className="relative overflow-hidden bg-canvas px-6 pt-2 pb-16 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          PERSONAL VIP PASS
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          Thẻ mời dành riêng cho bạn
        </h2>
        <p className="mt-1 text-[12.5px] font-light text-muted">
          Chạm hoặc rê tay lên thẻ để nghiêng hiệu ứng ép kim 3D
        </p>
      </motion.header>

      {/* 3D Perspective Stage */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        style={{ perspective: 1000 }}
        className="mt-6"
      >
        <motion.div
          ref={cardRef}
          onPointerEnter={(e) => {
            setIsInteracting(true)
            updateTiltFromClientPoint(e.clientX, e.clientY)
          }}
          onPointerMove={(e) => {
            setIsInteracting(true)
            updateTiltFromClientPoint(e.clientX, e.clientY)
          }}
          onPointerLeave={handleResetTilt}
          onPointerCancel={handleResetTilt}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            backgroundImage: foilBorderSheen,
          }}
          className="relative mx-auto w-full cursor-grab rounded-[14px] p-[1.5px] shadow-[0_26px_52px_-20px_rgba(26,27,30,0.58)] transition-shadow active:cursor-grabbing"
        >
          <div className="card-sheen relative overflow-hidden rounded-[12.5px] bg-obsidian px-5 py-6 text-left text-white">
            {/* Real-time pointer-tracked champagne foil reflection */}
            <motion.div
              aria-hidden="true"
              style={{ backgroundImage: foilGlare }}
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            />

            {/* Fine inner editorial double-hairline foil border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[8px] border border-champagne-soft/22"
            />

            {/* Card Content Layer */}
            <div className="relative z-20">
              {/* Top Row */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-geo text-[9px] font-medium tracking-[0.26em] text-champagne-soft/90 uppercase">
                  <Sparkles className="h-3 w-3 text-champagne-soft" strokeWidth={1.6} />
                  <span>CLASS OF 2026</span>
                </span>
                <span className="rounded-full border border-champagne-soft/30 bg-white/[0.04] px-2.5 py-0.5 font-geo text-[9.5px] font-medium tracking-[0.18em] text-champagne-soft tabular-nums">
                  {ticketCode}
                </span>
              </div>

              {/* Script Lockup */}
              <div className="mt-4">
                <p className="font-script text-[44px] leading-[0.86] text-champagne-soft">
                  {config.scriptTitle}
                </p>
                <p className="mt-2.5 font-geo text-[10px] font-light tracking-[0.32em] text-white/70 uppercase">
                  {config.vietnameseTitle}
                </p>
              </div>

              {/* Personalized Guest Name & Role Badge */}
              <div className="mt-5 border-t border-white/12 pt-4">
                <p className="font-geo text-[8.5px] font-medium tracking-[0.26em] text-champagne-soft/70 uppercase">
                  PERSONAL INVITATION FOR
                </p>
                <p className="mt-1 font-serif text-[29px] leading-tight font-light italic text-white">
                  {displayName}
                </p>
                {savedRsvp?.roleTag && (
                  <p className="mt-1 font-geo text-[9.5px] font-medium tracking-[0.2em] text-champagne-soft uppercase">
                    {savedRsvp.roleTag}
                  </p>
                )}
              </div>

              {/* Bottom Info + Scannable Gold-on-Obsidian QR + Optional Signature */}
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/12 pt-4">
                <div className="min-w-0 space-y-1">
                  <p className="font-geo text-[10.5px] font-medium tracking-[0.18em] text-champagne-soft tabular-nums">
                    {config.dateDots} · {config.timeDisplay.split('—')[0]?.trim() || '08:30'}
                  </p>
                  <p className="truncate text-[12px] font-light text-white/75">
                    {config.venueName}
                  </p>
                  {savedRsvp?.signatureDataUrl ? (
                    <div className="pt-1.5">
                      <img
                        src={savedRsvp.signatureDataUrl}
                        alt={`Chữ ký tay của ${displayName}`}
                        style={{
                          filter:
                            'invert(1) sepia(0.42) saturate(1.15) brightness(0.96)',
                        }}
                        className="h-8 max-w-[140px] object-contain object-left opacity-90"
                      />
                    </div>
                  ) : (
                    <p className="pt-0.5 font-geo text-[9px] tracking-[0.18em] text-white/45 uppercase">
                      {isInteracting ? '3D FOIL ACTIVE' : 'VIP GUEST ACCESS'}
                    </p>
                  )}
                </div>

                {qrDataUrl && (
                  <div className="shrink-0 rounded-[6px] border border-champagne-soft/25 bg-obsidian p-1">
                    <img
                      src={qrDataUrl}
                      alt="Mã QR thẻ mời cá nhân"
                      className="block h-[54px] w-[54px]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Quick Actions right below the 3D Pass */}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <motion.button
          type="button"
          onClick={handleQuickDownload}
          disabled={isDownloading}
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.97 }}
          className="cta-sheen inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-obsidian px-4 py-2.5 text-[11.5px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(26,27,30,0.45)] disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
          <span>{isDownloading ? 'Đang tạo...' : 'Lưu thẻ Story'}</span>
        </motion.button>

        <motion.button
          type="button"
          onClick={onOpenRsvp}
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[11.5px] font-medium text-ink transition-colors hover:border-ink hover:bg-alabaster"
        >
          <CalendarCheck2 className="h-3.5 w-3.5 text-champagne" strokeWidth={1.7} />
          <span>{savedRsvp ? 'Sửa xác nhận' : 'Xác nhận tham gia'}</span>
        </motion.button>
      </div>
    </section>
  )
}
