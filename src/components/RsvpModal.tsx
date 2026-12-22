import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Download,
  ImagePlus,
  Lock,
  Minus,
  Plus,
  Trash2,
  Wand2,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  GUEST_ROLE_TAGS,
  WISH_SUGGESTIONS,
  type GuestbookWish,
} from '../data/invitation'
import {
  loadMySavedRsvp,
  submitRsvp,
  type AttendanceStatus,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import { fireRsvpCelebration } from '../utils/confetti'
import { playCameraShutter, playQuietPress } from '../utils/soundEffects'
import { downloadGuestTicketPng } from '../utils/ticketCanvas'
import { SignaturePad } from './SignaturePad'

interface RsvpModalProps {
  isOpen: boolean
  initialGuestName: string
  lockedGuestName?: string
  onClose: () => void
  onWishesUpdated: (wishes: GuestbookWish[]) => void
  onSubmissionSaved: (submission: RsvpSubmission) => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/** Downscales uploaded guest photo cleanly to <=520px JPEG so storage stays light & fast */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Read error'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Image load error'))
      img.onload = () => {
        const maxSide = 520
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '')
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      img.src = typeof reader.result === 'string' ? reader.result : ''
    }
    reader.readAsDataURL(file)
  })
}

export function RsvpModal({
  isOpen,
  initialGuestName,
  lockedGuestName = '',
  onClose,
  onWishesUpdated,
  onSubmissionSaved,
}: RsvpModalProps) {
  const { config } = useInvitationConfig()
  const fixedName = lockedGuestName.trim()
  const isNameLocked = fixedName.length > 0

  const [savedSubmission, setSavedSubmission] = useState<RsvpSubmission | null>(
    () => {
      const cached = loadMySavedRsvp()
      if (isNameLocked && cached && cached.guestName.trim() !== fixedName) {
        return null
      }
      return cached
    },
  )
  const [isEditing, setIsEditing] = useState<boolean>(() => !savedSubmission)

  const [guestName, setGuestName] = useState<string>(
    () => (isNameLocked ? fixedName : savedSubmission?.guestName || initialGuestName),
  )

  useEffect(() => {
    if (!isOpen) return
    const cached = loadMySavedRsvp()
    const matching =
      isNameLocked && cached && cached.guestName.trim() !== fixedName
        ? null
        : cached
    setSavedSubmission(matching)
    if (!matching) {
      setIsEditing(true)
      setGuestName(isNameLocked ? fixedName : initialGuestName)
    } else if (isNameLocked) {
      setGuestName(fixedName)
    }
  }, [isOpen, initialGuestName, isNameLocked, fixedName])

  useEffect(() => {
    if (isNameLocked) {
      setGuestName(fixedName)
    } else if (!savedSubmission && initialGuestName) {
      setGuestName(initialGuestName)
    }
  }, [initialGuestName, savedSubmission, isNameLocked, fixedName])

  const [status, setStatus] = useState<AttendanceStatus>(
    () => savedSubmission?.status ?? 'attending',
  )
  const [guestsCount, setGuestsCount] = useState<number>(
    () => Math.max(1, savedSubmission?.guestsCount ?? 1),
  )
  const [roleTag, setRoleTag] = useState<string>(
    () => savedSubmission?.roleTag ?? GUEST_ROLE_TAGS[0],
  )
  const [wish, setWish] = useState<string>(() => savedSubmission?.wish ?? '')
  const [photoDataUrl, setPhotoDataUrl] = useState<string>(
    () => savedSubmission?.photoDataUrl ?? '',
  )
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>(
    () => savedSubmission?.signatureDataUrl ?? '',
  )
  const [suggestionIdx, setSuggestionIdx] = useState<number>(0)
  const [nameError, setNameError] = useState<string>('')
  const [submitError, setSubmitError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const photoInputRef = useRef<HTMLInputElement | null>(null)

  const handleSuggestWish = () => {
    const nextMessage = WISH_SUGGESTIONS[suggestionIdx % WISH_SUGGESTIONS.length]
    setWish(nextMessage)
    setSuggestionIdx((prev) => (prev + 1) % WISH_SUGGESTIONS.length)
  }

  const handlePhotoSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const compressed = await compressImageFile(file)
      setPhotoDataUrl(compressed)
      playCameraShutter()
    } catch {
      // Ignore invalid image files cleanly
    } finally {
      event.target.value = ''
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!guestName.trim()) {
      setNameError('Vui lòng nhập tên của bạn.')
      return
    }

    setNameError('')
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const { submission, wishes } = await submitRsvp({
        guestName,
        status,
        guestsCount,
        wish,
        roleTag,
        photoDataUrl,
        signatureDataUrl,
        existingTicketCode: savedSubmission?.ticketCode,
      })

      setSavedSubmission(submission)
      setIsEditing(false)
      onWishesUpdated(wishes)
      onSubmissionSaved(submission)
      playQuietPress()
      fireRsvpCelebration()
    } catch {
      setSubmitError(
        'Chưa thể lưu phản hồi lên hệ thống. Vui lòng kiểm tra kết nối và thử lại nhé.',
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
    if (savedSubmission) {
      setGuestName(isNameLocked ? fixedName : savedSubmission.guestName)
      setStatus(savedSubmission.status)
      setGuestsCount(Math.max(1, savedSubmission.guestsCount || 1))
      setRoleTag(savedSubmission.roleTag ?? GUEST_ROLE_TAGS[0])
      setWish('')
      setPhotoDataUrl(savedSubmission.photoDataUrl ?? '')
      setSignatureDataUrl(savedSubmission.signatureDataUrl ?? '')
    }
    setIsEditing(true)
  }

  const showTicket = savedSubmission !== null && !isEditing

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận tham dự và gửi lời chúc"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[3px] sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_CINEMA }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[18px] bg-canvas px-6 pt-6 pb-8 shadow-2xl sm:rounded-[14px]"
          >
            {/* Top header + close button */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
                  RSVP · PHẢN HỒI & LƯU BÚT
                </p>
                <h3 className="mt-0.5 font-serif text-[25px] leading-tight font-light text-ink">
                  {showTicket ? 'Vé mời của bạn' : 'Xác nhận tham dự'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-alabaster text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>

            {!showTicket ? (
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="modal-guest-name"
                      className="block text-[12px] font-medium text-muted"
                    >
                      Tên của bạn
                    </label>
                    {isNameLocked && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-light text-champagne">
                        <Lock className="h-3 w-3" strokeWidth={1.7} />
                        <span>Cố định theo thư mời riêng</span>
                      </span>
                    )}
                  </div>
                  <input
                    id="modal-guest-name"
                    type="text"
                    readOnly={isNameLocked}
                    value={guestName}
                    onChange={(e) => {
                      if (isNameLocked) return
                      setGuestName(e.target.value)
                      if (nameError) setNameError('')
                    }}
                    placeholder="Nhập tên để in lên vé mời..."
                    className={`mt-1.5 w-full rounded-[8px] border border-ink/15 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted/60 focus:outline-none ${
                      isNameLocked
                        ? 'cursor-default bg-alabaster font-medium text-ink/85'
                        : 'bg-alabaster/70 focus:border-ink focus:bg-canvas'
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1 text-[12px] text-accent-wine">
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Expressive Role Tag Selector */}
                <div>
                  <span className="block text-[12px] font-medium text-muted">
                    Vai trò của bạn trong thanh xuân của mình
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GUEST_ROLE_TAGS.map((tag) => {
                      const active = roleTag === tag
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setRoleTag(tag)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors ${
                            active
                              ? 'bg-obsidian text-champagne-soft'
                              : 'border border-ink/12 bg-alabaster/80 text-muted hover:border-champagne hover:text-ink'
                          }`}
                        >
                          {tag}
                        </button>
                      )
                    })}
                  </div>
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
                      htmlFor="modal-guest-wish"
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
                    id="modal-guest-wish"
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
                        onClick={() => setPhotoDataUrl('')}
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
                  className="cta-sheen mt-2 w-full cursor-pointer rounded-full bg-obsidian px-5 py-3.5 font-geo text-[11px] font-medium tracking-[0.2em] text-white uppercase transition-opacity hover:opacity-95 disabled:opacity-60"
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
                    {savedSubmission.roleTag && (
                      <p className="mt-1 font-geo text-[10px] tracking-[0.18em] text-champagne-soft/85 uppercase">
                        {savedSubmission.roleTag}
                      </p>
                    )}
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
                    Chỉnh sửa phản hồi & ký lại
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
