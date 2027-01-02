import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  Download,
  ImagePlus,
  Minus,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { WISH_SUGGESTIONS, type GuestbookWish } from '../data/invitation'
import {
  submitRsvp,
  type AttendanceStatus,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import { fireRsvpCelebration } from '../utils/confetti'
import {
  applyGuestSessionToConfig,
  type GuestInviteSession,
} from '../utils/guestSession'
import { playCameraShutter, playQuietPress } from '../utils/soundEffects'
import { downloadGuestTicketPng } from '../utils/ticketCanvas'
import { SignaturePad } from './SignaturePad'

interface RsvpSectionProps {
  lockedGuestName?: string
  inviteCode?: string
  guestSession?: GuestInviteSession
  existingRsvp: RsvpSubmission | null
  onWishesUpdated: (wishes: GuestbookWish[]) => void
  onSubmissionSaved: (submission: RsvpSubmission) => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

const MAX_GUESTBOOK_PHOTO_SIDE = 1800
const MAX_GUESTBOOK_PHOTO_BYTES = 2.6 * 1024 * 1024 // Headroom under 3MB Storage limit

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality)
  })
}

/**
 * Prepares a sharp high-resolution guestbook photo (up to 1800px, JPEG 0.92) as a binary Blob
 * for Supabase Storage CDN upload, preserving group-photo facial detail without bloating the database.
 */
async function prepareHighResPhoto(file: File): Promise<{
  blob: Blob
  previewUrl: string
}> {
  const sourceUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Image load error'))
      image.src = sourceUrl
    })

    const naturalW = img.naturalWidth || img.width
    const naturalH = img.naturalHeight || img.height
    const scale = Math.min(
      1,
      MAX_GUESTBOOK_PHOTO_SIDE / Math.max(naturalW, naturalH),
    )
    const w = Math.max(1, Math.round(naturalW * scale))
    const h = Math.max(1, Math.round(naturalH * scale))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas unavailable')
    }
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)

    let blob = await canvasToJpegBlob(canvas, 0.92)
    if (blob && blob.size > MAX_GUESTBOOK_PHOTO_BYTES) {
      blob = await canvasToJpegBlob(canvas, 0.86)
    }
    if (blob && blob.size > MAX_GUESTBOOK_PHOTO_BYTES) {
      blob = await canvasToJpegBlob(canvas, 0.8)
    }
    if (!blob) {
      throw new Error('Blob encoding failed')
    }

    return {
      blob,
      previewUrl: URL.createObjectURL(blob),
    }
  } finally {
    URL.revokeObjectURL(sourceUrl)
  }
}

/**
 * Inline Modern Editorial RSVP, Guestbook Wish, Throwback Photo & Signature Section.
 * Rendered directly on the invitation page so every guest immediately sees and completes
 * attendance confirmation while scrolling without needing to tap a hidden modal trigger.
 */
export function RsvpSection({
  lockedGuestName = '',
  inviteCode = '',
  guestSession = 'all',
  existingRsvp,
  onWishesUpdated,
  onSubmissionSaved,
}: RsvpSectionProps) {
  const { config: rawConfig } = useInvitationConfig()
  const config = useMemo(
    () => applyGuestSessionToConfig(rawConfig, guestSession),
    [rawConfig, guestSession],
  )
  const fixedName = lockedGuestName.trim()
  const cleanInviteCode = inviteCode.trim()
  const isLinkedGuest = fixedName.length > 0 && cleanInviteCode.length > 0

  const [savedSubmission, setSavedSubmission] = useState<RsvpSubmission | null>(
    () => existingRsvp,
  )
  const [isEditing, setIsEditing] = useState<boolean>(() => !existingRsvp)
  const [guestName, setGuestName] = useState<string>(() =>
    isLinkedGuest ? fixedName : existingRsvp?.guestName ?? '',
  )
  const [status, setStatus] = useState<AttendanceStatus>(
    () => existingRsvp?.status ?? 'attending',
  )
  const [guestsCount, setGuestsCount] = useState<number>(() =>
    Math.max(1, existingRsvp?.guestsCount ?? 1),
  )
  const [wish, setWish] = useState<string>(() => existingRsvp?.wish ?? '')
  const [photoDataUrl, setPhotoDataUrl] = useState<string>(
    () => existingRsvp?.photoDataUrl ?? '',
  )
  const [pendingPhotoBlob, setPendingPhotoBlob] = useState<Blob | null>(null)
  const localPhotoPreviewRef = useRef<string | null>(null)
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>(
    () => existingRsvp?.signatureDataUrl ?? '',
  )
  const [suggestionIdx, setSuggestionIdx] = useState<number>(0)
  const [honeypot, setHoneypot] = useState<string>('')
  const [nameError, setNameError] = useState<string>('')
  const [submitError, setSubmitError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const photoInputRef = useRef<HTMLInputElement | null>(null)
  const lastSyncedKeyRef = useRef<string | null>(
    existingRsvp ? `${existingRsvp.id}:${existingRsvp.submittedAt}` : null,
  )

  const revokeLocalPhotoPreview = () => {
    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current)
      localPhotoPreviewRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      revokeLocalPhotoPreview()
    }
  }, [])

  useEffect(() => {
    const nextKey = existingRsvp
      ? `${existingRsvp.id}:${existingRsvp.submittedAt}`
      : null

    if (nextKey !== lastSyncedKeyRef.current) {
      lastSyncedKeyRef.current = nextKey
      setSavedSubmission(existingRsvp)
      setNameError('')
      setSubmitError('')
      revokeLocalPhotoPreview()
      setPendingPhotoBlob(null)

      if (existingRsvp) {
        setIsEditing(false)
        setGuestName(isLinkedGuest ? fixedName : existingRsvp.guestName)
        setStatus(existingRsvp.status)
        setGuestsCount(Math.max(1, existingRsvp.guestsCount || 1))
        setWish(existingRsvp.wish ?? '')
        setPhotoDataUrl(existingRsvp.photoDataUrl ?? '')
        setSignatureDataUrl(existingRsvp.signatureDataUrl ?? '')
      } else {
        setIsEditing(true)
        setGuestName(isLinkedGuest ? fixedName : '')
        setStatus('attending')
        setGuestsCount(1)
        setWish('')
        setPhotoDataUrl('')
        setSignatureDataUrl('')
      }
    } else if (isLinkedGuest && fixedName) {
      setGuestName(fixedName)
    }
  }, [existingRsvp, isLinkedGuest, fixedName])

  const handleSuggestWish = () => {
    const nextMessage = WISH_SUGGESTIONS[suggestionIdx % WISH_SUGGESTIONS.length]
    setWish(nextMessage)
    setSuggestionIdx((prev) => (prev + 1) % WISH_SUGGESTIONS.length)
  }

  const handlePhotoSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const { blob, previewUrl } = await prepareHighResPhoto(file)
      revokeLocalPhotoPreview()
      localPhotoPreviewRef.current = previewUrl
      setPendingPhotoBlob(blob)
      setPhotoDataUrl(previewUrl)
      playCameraShutter()
    } catch {
      // Ignore invalid image files cleanly
    } finally {
      event.target.value = ''
    }
  }

  const handleRemovePhoto = () => {
    revokeLocalPhotoPreview()
    setPendingPhotoBlob(null)
    setPhotoDataUrl('')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const finalName = isLinkedGuest ? fixedName : guestName.trim()
    if (!finalName) {
      setNameError('Vui lòng nhập tên của bạn.')
      return
    }

    setNameError('')
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const { submission, wishes } = await submitRsvp({
        guestName: finalName,
        inviteCode: isLinkedGuest ? cleanInviteCode : undefined,
        status,
        guestsCount,
        wish,
        roleTag: '',
        photoDataUrl: pendingPhotoBlob ? undefined : photoDataUrl,
        photoBlob: pendingPhotoBlob,
        signatureDataUrl,
        honeypot,
      })

      revokeLocalPhotoPreview()
      setPendingPhotoBlob(null)
      setPhotoDataUrl(submission.photoDataUrl ?? '')
      lastSyncedKeyRef.current = `${submission.id}:${submission.submittedAt}`
      setSavedSubmission(submission)
      setIsEditing(false)
      onWishesUpdated(wishes)
      onSubmissionSaved(submission)
      playQuietPress()
      fireRsvpCelebration()
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : 'Chưa thể gửi phản hồi lúc này. Bạn vui lòng thử lại sau nhé.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDownloadTicket = async () => {
    if (!savedSubmission || isDownloading) return
    setIsDownloading(true)
    try {
      await downloadGuestTicketPng(savedSubmission, config)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleEdit = () => {
    setNameError('')
    setSubmitError('')
    revokeLocalPhotoPreview()
    setPendingPhotoBlob(null)
    if (isLinkedGuest && savedSubmission) {
      setGuestName(fixedName)
      setStatus(savedSubmission.status)
      setGuestsCount(Math.max(1, savedSubmission.guestsCount || 1))
      setWish(savedSubmission.wish ?? '')
      setPhotoDataUrl(savedSubmission.photoDataUrl ?? '')
      setSignatureDataUrl(savedSubmission.signatureDataUrl ?? '')
    } else {
      setGuestName('')
      setStatus('attending')
      setGuestsCount(1)
      setWish('')
      setPhotoDataUrl('')
      setSignatureDataUrl('')
    }
    setIsEditing(true)
  }

  const showTicket = savedSubmission !== null && !isEditing

  return (
    <section
      id="rsvp-section"
      aria-label="Xác nhận tham dự và gửi lời chúc"
      className="relative scroll-mt-4 bg-alabaster px-6 py-14 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          RSVP · PHẢN HỒI & LƯU BÚT
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          {showTicket ? 'Vé mời của bạn' : 'Xác nhận tham dự'}
        </h2>
        <p className="mx-auto mt-1 max-w-[295px] text-[12.5px] font-light text-muted">
          {showTicket
            ? 'Cảm ơn bạn đã xác nhận — lưu vé về máy để làm kỷ niệm nhé'
            : 'Cho mình biết bạn có thể đến chung vui và để lại đôi dòng lưu bút nhé'}
        </p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="mt-6 rounded-[14px] border border-ink/10 bg-canvas p-5 text-left shadow-[0_18px_42px_-26px_rgba(30,31,35,0.22)]"
      >
        {!showTicket ? (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            {/* Invisible anti-bot honeypot field */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <div>
              <label
                htmlFor={isLinkedGuest ? undefined : 'inline-guest-name'}
                className="block text-[12px] font-medium text-muted"
              >
                Tên khách mời
              </label>
              {isLinkedGuest ? (
                <div
                  aria-label={`Khách mời: ${fixedName}`}
                  className="mt-1.5 w-full rounded-[8px] border border-ink/12 bg-alabaster px-3.5 py-2.5 text-[14px] font-medium text-ink/90 select-none"
                >
                  {fixedName}
                </div>
              ) : (
                <input
                  id="inline-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value)
                    if (nameError) setNameError('')
                  }}
                  placeholder="Nhập họ tên của bạn..."
                  autoComplete="name"
                  maxLength={80}
                  className="mt-1.5 w-full rounded-[8px] border border-ink/15 bg-alabaster/70 px-3.5 py-2.5 text-[14px] font-medium text-ink placeholder:font-light placeholder:text-muted/60 focus:border-ink focus:bg-canvas focus:outline-none"
                />
              )}
              {nameError && (
                <p className="mt-1 text-[12px] text-accent-wine">{nameError}</p>
              )}
            </div>

            <div>
              <span className="block text-[12px] font-medium text-muted">
                Bạn sẽ đến chung vui chứ?
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus('attending')}
                  aria-pressed={status === 'attending'}
                  className={`cursor-pointer rounded-[8px] border px-3 py-2.5 text-[12.5px] font-medium transition-colors ${
                    status === 'attending'
                      ? 'border-obsidian bg-obsidian text-white'
                      : 'border-ink/15 bg-canvas text-ink hover:border-ink/40'
                  }`}
                >
                  Chắc chắn sẽ đến
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('declined')}
                  aria-pressed={status === 'declined'}
                  className={`cursor-pointer rounded-[8px] border px-3 py-2.5 text-[12.5px] font-medium transition-colors ${
                    status === 'declined'
                      ? 'border-obsidian bg-obsidian text-white'
                      : 'border-ink/15 bg-canvas text-ink hover:border-ink/40'
                  }`}
                >
                  Tiếc quá, hẹn dịp khác
                </button>
              </div>
            </div>

            {status === 'attending' && (
              <div className="flex items-center justify-between rounded-[8px] bg-alabaster/80 px-4 py-3">
                <span className="text-[13px] font-medium text-ink">
                  Số người tham dự
                </span>
                <div className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-canvas p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setGuestsCount((prev) => Math.max(1, prev - 1))
                    }
                    aria-label="Giảm số người"
                    disabled={guestsCount <= 1}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-alabaster disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[28px] text-center font-geo text-[13px] font-semibold text-ink tabular-nums">
                    {guestsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setGuestsCount((prev) => Math.min(6, prev + 1))
                    }
                    aria-label="Tăng số người"
                    disabled={guestsCount >= 6}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-alabaster disabled:opacity-35"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="inline-guest-wish"
                  className="block text-[12px] font-medium text-muted"
                >
                  Lời chúc gửi tân cử nhân{' '}
                  <span className="font-light">(tùy chọn)</span>
                </label>
                <button
                  type="button"
                  onClick={handleSuggestWish}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-alabaster px-2.5 py-1 text-[11px] font-medium text-champagne transition-colors hover:border-champagne hover:bg-champagne-soft/30"
                >
                  <Wand2 className="h-3 w-3" strokeWidth={1.7} />
                  <span>Gợi ý câu chúc</span>
                </button>
              </div>
              <textarea
                id="inline-guest-wish"
                rows={2}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                placeholder="Gửi vài dòng lời chúc để hiển thị lên thiệp..."
                className="mt-1.5 w-full resize-none rounded-[8px] border border-ink/15 bg-alabaster/70 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink placeholder:text-muted/60 focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>

            {/* Optional Throwback Photo Attachment for Guestbook Memory Wall */}
            <div>
              <span className="block text-[12px] font-medium text-muted">
                Đính kèm 1 tấm ảnh kỷ niệm chung{' '}
                <span className="font-light">(tùy chọn)</span>
              </span>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              {photoDataUrl ? (
                <div className="mt-1.5 flex items-center gap-3 rounded-[8px] border border-ink/12 bg-alabaster/70 p-2">
                  <img
                    src={photoDataUrl}
                    alt="Ảnh kỷ niệm đính kèm"
                    className="h-14 w-14 rounded-[6px] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium text-ink">
                      Đã chọn ảnh kỷ niệm
                    </p>
                    <p className="text-[11px] font-light text-muted">
                      Ảnh sẽ hiển thị trên Tường Lưu Bút
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    aria-label="Xóa ảnh đính kèm"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-accent-wine"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-dashed border-ink/20 bg-alabaster/50 py-2.5 text-[12px] font-medium text-muted transition-colors hover:border-champagne hover:text-ink"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-champagne" />
                  <span>Tải lên ảnh chụp cùng nhau để treo lên lưu bút</span>
                </button>
              )}
            </div>

            {/* Live Handwritten Graduation Yearbook Signature Pad */}
            <SignaturePad
              value={signatureDataUrl}
              onChange={setSignatureDataUrl}
            />

            {submitError && (
              <p className="rounded-[8px] border border-accent-wine/25 bg-accent-wine/5 px-3 py-2 text-[12px] text-accent-wine">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="cta-sheen mt-2 w-full cursor-pointer rounded-full bg-obsidian px-5 py-3.5 font-geo text-[11px] font-medium tracking-[0.2em] text-white uppercase shadow-[0_14px_28px_-14px_rgba(26,27,30,0.55)] transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {isSubmitting ? 'Đang gửi...' : 'Gửi xác nhận & lưu bút'}
            </button>
          </form>
        ) : (
          /* Modern Editorial Personalized Pass Card */
          <div className="text-left">
            <div className="overflow-hidden rounded-[12px] border border-ink/10 bg-alabaster">
              <div className="card-sheen bg-obsidian px-5 py-4 text-white">
                <div className="flex items-center justify-between">
                  <span className="font-geo text-[9.5px] tracking-[0.22em] text-champagne-soft uppercase">
                    PERSONAL PASS
                  </span>
                  <span className="font-geo text-[11px] font-medium tracking-[0.14em] text-white/80">
                    {savedSubmission.ticketCode}
                  </span>
                </div>
                <p className="mt-2 font-serif text-[27px] leading-tight font-light italic text-white">
                  {savedSubmission.guestName}
                </p>
              </div>

              <div className="space-y-2.5 px-5 py-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Trạng thái</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-wine/10 px-2.5 py-0.5 text-[11.5px] font-medium text-accent-wine">
                    <Check className="h-3 w-3" strokeWidth={2} />
                    {savedSubmission.status === 'attending'
                      ? `Tham dự · ${savedSubmission.guestsCount} người`
                      : 'Gửi lời chúc từ xa'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-ink/8 pt-2.5">
                  <span className="text-muted">Thời gian</span>
                  <span className="font-medium text-ink">
                    {config.dateDisplay} ·{' '}
                    {config.timeDisplay.split('—')[0]?.trim() || '08:30'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Địa điểm</span>
                  <span className="font-medium text-ink">
                    {config.venueName}
                  </span>
                </div>

                {savedSubmission.signatureDataUrl && (
                  <div className="flex items-center justify-between border-t border-ink/8 pt-2.5">
                    <span className="text-muted">Chữ ký lưu bút</span>
                    <img
                      src={savedSubmission.signatureDataUrl}
                      alt={`Chữ ký tay của ${savedSubmission.guestName}`}
                      className="h-9 max-w-[140px] object-contain object-right"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                className="cta-sheen inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-3.5 font-geo text-[11px] font-medium tracking-[0.18em] text-white uppercase transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <Download className="h-4 w-4" strokeWidth={1.7} />
                <span>
                  {isDownloading
                    ? 'Đang xuất ảnh Story...'
                    : 'Tải vé lưu niệm (.PNG)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleEdit}
                className="cursor-pointer text-[12.5px] font-normal text-muted underline underline-offset-4 transition-colors hover:text-ink"
              >
                {isLinkedGuest
                  ? 'Chỉnh sửa xác nhận & ký lại'
                  : 'Gửi xác nhận mới'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  )
}
