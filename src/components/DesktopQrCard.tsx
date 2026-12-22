import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Smartphone } from 'lucide-react'
import QRCode from 'qrcode'
import {
  buildPersonalizedInviteUrl,
  generateInviteCode,
} from '../utils/inviteLink'

interface DesktopQrCardProps {
  guestName: string
  inviteCode?: string
}

/**
 * Clean desktop-only card outside the 430px mobile artboard (xl+ screens)
 * allowing guests on PC/laptop to scan straight into their personalized mobile view.
 */
export function DesktopQrCard({ guestName, inviteCode }: DesktopQrCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const fallbackInviteCode = useMemo(() => generateInviteCode(), [])
  const activeInviteCode = inviteCode?.trim() || fallbackInviteCode

  useEffect(() => {
    if (typeof window === 'undefined') return

    const qrUrl = buildPersonalizedInviteUrl(
      window.location.origin + window.location.pathname,
      guestName,
      activeInviteCode,
    )

    let cancelled = false
    QRCode.toDataURL(qrUrl, {
      width: 148,
      margin: 1,
      color: {
        dark: '#1E1F23',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [guestName, activeInviteCode])

  if (!qrDataUrl) return null

  return (
    <motion.aside
      aria-label="Mã QR xem thiệp trên điện thoại"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35 }}
      className="fixed right-6 bottom-6 z-30 hidden w-[144px] flex-col items-center rounded-[12px] border border-ink/8 bg-canvas/95 p-3.5 text-center shadow-[0_14px_34px_-16px_rgba(26,27,30,0.16)] backdrop-blur-md xl:flex"
    >
      <div className="overflow-hidden rounded-[6px] border border-ink/8 bg-canvas p-1.5">
        <img
          src={qrDataUrl}
          alt="Quét mã QR để mở thiệp trên điện thoại"
          className="h-[104px] w-[104px] block"
        />
      </div>
      <div className="mt-2.5 flex items-center gap-1 text-[10.5px] font-medium text-ink">
        <Smartphone className="h-3 w-3 text-champagne" strokeWidth={1.7} />
        <span>Xem trên điện thoại</span>
      </div>
      <p className="mt-0.5 text-[9.5px] leading-snug font-light text-muted">
        Quét QR để mở đúng thiệp của bạn
      </p>
    </motion.aside>
  )
}
