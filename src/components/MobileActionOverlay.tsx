import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar,
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Share2,
  X,
} from 'lucide-react'
import {
  buildAndroidExternalBrowserUrl,
  buildIosSafariExternalUrl,
  detectBrowserEnv,
} from '../utils/inAppBrowser'
import {
  buildCalendarApiUrl,
  buildGoogleCalendarUrl,
} from '../utils/calendar'
import {
  closeMobileActionOverlay,
  dataUrlToImageFile,
  subscribeMobileAction,
  type MobileActionState,
} from '../utils/mobileActions'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Global Modern Editorial overlay handling two mobile/Zalo-sensitive actions:
 * 1. Saving exported PNG images (VIP Ticket, Photobooth Strip, Thank-You Card, QR)
 *    without triggering broken blob:/data: downloads inside Zalo/Messenger WKWebView.
 * 2. Adding ceremony to calendar (Google Calendar 1-tap + Apple Calendar / HTTPS .ics).
 */
export function MobileActionOverlay() {
  const [state, setState] = useState<MobileActionState>({ kind: 'idle' })
  const [shareDisabled, setShareDisabled] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const env = useMemo(() => detectBrowserEnv(), [])

  useEffect(() => {
    return subscribeMobileAction((next) => {
      setState(next)
      setShareDisabled(false)
      setIsSharing(false)
      setCopiedLink(false)
    })
  }, [])

  useEffect(() => {
    if (state.kind === 'idle') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMobileActionOverlay()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [state.kind])

  const imageFile = useMemo(() => {
    if (state.kind !== 'image') return null
    return dataUrlToImageFile(state.payload.dataUrl, state.payload.filename)
  }, [state])

  const canShareImageFile = useMemo(() => {
    if (shareDisabled || !imageFile) return false
    if (typeof navigator === 'undefined') return false
    if (typeof navigator.share !== 'function') return false
    if (typeof navigator.canShare !== 'function') return false
    try {
      return navigator.canShare({ files: [imageFile] })
    } catch {
      return false
    }
  }, [imageFile, shareDisabled])

  const handleNativeShareImage = async () => {
    if (state.kind !== 'image' || !imageFile || isSharing) return
    setIsSharing(true)
    try {
      await navigator.share({
        files: [imageFile],
        title: state.payload.title,
      })
    } catch (err) {
      // Ignore user cancellation; hide button cleanly if in-app webview blocks file sharing
      if (!(err instanceof Error && err.name === 'AbortError')) {
        setShareDisabled(true)
      }
    } finally {
      setIsSharing(false)
    }
  }

  const handleCopyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // Fallback copy via temporary input for older in-app webviews
      try {
        const input = document.createElement('input')
        input.value = window.location.href
        input.setAttribute('readonly', '')
        input.style.position = 'fixed'
        input.style.opacity = '0'
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        setCopiedLink(true)
        window.setTimeout(() => setCopiedLink(false), 2000)
      } catch {
        // Ignore clipboard restriction
      }
    }
  }

  return (
    <AnimatePresence>
      {state.kind === 'image' && (
        <motion.div
          key="mobile-image-save-modal"
          role="dialog"
          aria-modal="true"
          aria-label={state.payload.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={closeMobileActionOverlay}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-[#141518]/94 px-4 pt-5 pb-7 backdrop-blur-md"
        >
          {/* Top Header */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[420px] items-center justify-between gap-3"
          >
            <div className="min-w-0 text-left">
              <p className="font-geo text-[9.5px] font-medium tracking-[0.24em] text-champagne-soft/85 uppercase">
                LƯU ẢNH KỶ NIỆM
              </p>
              <h3 className="truncate font-serif text-[20px] leading-snug font-light text-white">
                {state.payload.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeMobileActionOverlay}
              aria-label="Đóng khung lưu ảnh"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>

          {/* Primary Guide Pill + Full-Resolution Interactive <img> (long-press saves to Photos natively) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-3 flex w-full max-w-[420px] flex-1 flex-col items-center justify-center gap-3 overflow-hidden"
          >
            <div className="rounded-full border border-champagne-soft/30 bg-white/10 px-4 py-1.5 text-center text-[12px] font-normal text-white/95">
              Nhấn giữ vào ảnh bên dưới → chọn{' '}
              <span className="font-semibold text-champagne-soft">
                Lưu ảnh
              </span>
            </div>

            <div className="flex max-h-[60dvh] w-full items-center justify-center">
              <img
                src={state.payload.dataUrl}
                alt={state.payload.title}
                style={{
                  WebkitTouchCallout: 'default',
                  WebkitUserSelect: 'auto',
                  userSelect: 'auto',
                  touchAction: 'auto',
                }}
                className="max-h-[58dvh] max-w-full rounded-[10px] object-contain shadow-[0_24px_60px_-14px_rgba(0,0,0,0.7)]"
              />
            </div>
          </div>

          {/* Bottom Actions */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[420px] flex-col gap-2.5"
          >
            {canShareImageFile && (
              <button
                type="button"
                onClick={() => void handleNativeShareImage()}
                disabled={isSharing}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-canvas px-5 py-3 font-geo text-[11px] font-semibold tracking-[0.16em] text-ink uppercase shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <Share2 className="h-4 w-4 text-champagne" strokeWidth={1.8} />
                <span>
                  {isSharing ? 'Đang mở bảng lưu...' : 'Lưu vào Ảnh / Chia sẻ'}
                </span>
              </button>
            )}

            {env.isAndroid && env.isInAppBrowser && (
              <a
                href={buildAndroidExternalBrowserUrl()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2.5 text-[12px] font-medium text-white/90 transition-colors hover:bg-white/15"
              >
                <ExternalLink className="h-3.5 w-3.5 text-champagne-soft" />
                <span>Mở bằng trình duyệt ngoài</span>
              </a>
            )}

            <button
              type="button"
              onClick={closeMobileActionOverlay}
              className="w-full cursor-pointer rounded-full border border-white/15 py-2.5 text-[12.5px] font-normal text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              Đóng
            </button>
          </div>
        </motion.div>
      )}

      {state.kind === 'calendar' && (
        <motion.div
          key="mobile-calendar-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Lưu lịch hẹn Lễ Tốt Nghiệp"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeMobileActionOverlay}
          className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 backdrop-blur-[3px] sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 28, opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE_CINEMA }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] overflow-hidden rounded-t-[18px] bg-canvas px-6 pt-5 pb-7 text-left text-ink shadow-[0_24px_60px_-16px_rgba(26,27,30,0.45)] sm:rounded-[14px]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
                  NHẮC LỊCH SỰ KIỆN
                </p>
                <h3 className="mt-1 font-serif text-[25px] leading-tight font-light text-ink">
                  Lưu vào lịch hẹn
                </h3>
              </div>
              <button
                type="button"
                onClick={closeMobileActionOverlay}
                aria-label="Đóng bảng lưu lịch"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-alabaster text-muted transition-colors hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>

            {/* Event Info Strip */}
            <div className="mt-4 rounded-[10px] border border-ink/8 bg-alabaster px-4 py-3">
              <p className="text-[13px] font-medium text-ink tabular-nums">
                {state.config.dateDisplay} · {state.config.timeDisplay}
              </p>
              <p className="mt-0.5 text-[12px] font-light text-muted">
                {state.config.venueName}
              </p>
            </div>

            {/* Action Options */}
            <div className="mt-4 flex flex-col gap-2.5">
              {/* Option 1: Google Calendar (works reliably inside Zalo, Messenger, Safari, Chrome, Desktop) */}
              <a
                href={buildGoogleCalendarUrl(state.config)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  window.setTimeout(closeMobileActionOverlay, 250)
                }}
                className="cta-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-3.5 text-[12.5px] font-medium text-white shadow-[0_12px_26px_-12px_rgba(26,27,30,0.45)] transition-opacity hover:opacity-95"
              >
                <CalendarPlus
                  className="h-4 w-4 text-champagne-soft"
                  strokeWidth={1.7}
                />
                <span>Thêm vào Google Calendar</span>
                <ExternalLink className="h-3.5 w-3.5 text-white/65" />
              </a>

              {/* Option 2: Native Apple Calendar / .ics */}
              {!env.isInAppBrowser ? (
                <a
                  href={buildCalendarApiUrl(state.config)}
                  onClick={() => {
                    window.setTimeout(closeMobileActionOverlay, 450)
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/18 bg-canvas px-5 py-3 text-[12.5px] font-medium text-ink transition-colors hover:border-ink hover:bg-alabaster"
                >
                  <Calendar className="h-4 w-4 text-champagne" strokeWidth={1.7} />
                  <span>
                    {env.isIOS
                      ? 'Thêm vào Lịch iPhone (Apple Calendar)'
                      : 'Tải tệp lịch cho điện thoại / máy tính'}
                  </span>
                </a>
              ) : env.isAndroid ? (
                <a
                  href={buildAndroidExternalBrowserUrl(
                    buildCalendarApiUrl(state.config),
                  )}
                  onClick={() => {
                    window.setTimeout(closeMobileActionOverlay, 350)
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/18 bg-canvas px-5 py-3 text-[12.5px] font-medium text-ink transition-colors hover:border-ink hover:bg-alabaster"
                >
                  <Calendar className="h-4 w-4 text-champagne" strokeWidth={1.7} />
                  <span>Lưu vào Lịch máy (qua trình duyệt)</span>
                </a>
              ) : (
                <>
                  {env.supportsSafariScheme && (
                    <a
                      href={buildIosSafariExternalUrl(
                        buildCalendarApiUrl(state.config),
                      )}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/18 bg-canvas px-5 py-3 text-[12.5px] font-medium text-ink transition-colors hover:border-ink hover:bg-alabaster"
                    >
                      <Calendar
                        className="h-4 w-4 text-champagne"
                        strokeWidth={1.7}
                      />
                      <span>Thêm vào Lịch iPhone (qua Safari)</span>
                    </a>
                  )}

                  <div className="rounded-[10px] border border-champagne/25 bg-alabaster/75 px-4 py-3 text-[12px] leading-relaxed text-muted">
                    <p>
                      {env.supportsSafariScheme ? (
                        <>
                          Nếu máy không tự chuyển sang Safari, hãy chạm dấu{' '}
                          <span className="font-semibold text-ink">⋯</span> ở góc
                          trên bên phải →{' '}
                          <span className="font-medium text-ink">
                            Mở bằng Safari
                          </span>{' '}
                          nhé.
                        </>
                      ) : (
                        <>
                          Nếu bạn muốn thêm thẳng vào{' '}
                          <span className="font-medium text-ink">
                            Lịch iPhone
                          </span>
                          , hãy chạm dấu{' '}
                          <span className="font-semibold text-ink">⋯</span> ở góc
                          trên bên phải →{' '}
                          <span className="font-medium text-ink">
                            Mở bằng Safari
                          </span>
                          , hoặc chọn{' '}
                          <span className="font-medium text-ink">
                            Google Calendar
                          </span>{' '}
                          ở nút trên nhé.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleCopyCurrentUrl()}
                      className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-3.5 py-1.5 text-[11.5px] font-medium text-ink transition-colors hover:border-ink"
                    >
                      {copiedLink ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-accent-wine"
                            strokeWidth={2}
                          />
                          <span>Đã sao chép đường dẫn thiệp</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-champagne" />
                          <span>Sao chép đường dẫn thiệp</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
