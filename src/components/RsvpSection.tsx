import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Minus, Plus } from 'lucide-react'
import { EVENT_TICKET, type GuestbookWish } from '../data/invitation'
import {
  loadSavedRsvp,
  submitRsvp,
  type AttendanceStatus,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import { playQuietPress } from '../utils/soundEffects'
import { downloadGuestTicketPng } from '../utils/ticketCanvas'

interface RsvpSectionProps {
  initialGuestName: string
  onWishesUpdated: (wishes: GuestbookWish[]) => void
}

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

export function RsvpSection({
  initialGuestName,
  onWishesUpdated,
}: RsvpSectionProps) {
  const [savedSubmission, setSavedSubmission] = useState<RsvpSubmission | null>(
    () => loadSavedRsvp(),
  )
  const [isEditing, setIsEditing] = useState<boolean>(() => !loadSavedRsvp())

  const [guestName, setGuestName] = useState<string>(
    () => savedSubmission?.guestName || initialGuestName,
  )
  const [status, setStatus] = useState<AttendanceStatus>(
    () => savedSubmission?.status ?? 'attending',
  )
  const [guestsCount, setGuestsCount] = useState<number>(
    () => Math.max(1, savedSubmission?.guestsCount ?? 1),
  )
  const [wish, setWish] = useState<string>(() => savedSubmission?.wish ?? '')
  const [nameError, setNameError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (!guestName.trim()) {
      setNameError('Vui lòng nhập tên của bạn.')
      return
    }

    setNameError('')
    setIsSubmitting(true)

    try {
      const { submission, wishes } = await submitRsvp({
        guestName,
        status,
        guestsCount,
        wish,
        existingTicketCode: savedSubmission?.ticketCode,
      })

      setSavedSubmission(submission)
      setIsEditing(false)
      onWishesUpdated(wishes)
      playQuietPress()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDownloadTicket = async () => {
    if (!savedSubmission || isDownloading) return
    setIsDownloading(true)
    try {
      await downloadGuestTicketPng(savedSubmission)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleEditResponse = () => {
    if (savedSubmission) {
      setGuestName(savedSubmission.guestName)
      setStatus(savedSubmission.status)
      setGuestsCount(Math.max(1, savedSubmission.guestsCount || 1))
      setWish('')
    }
    setIsEditing(true)
  }

  const showTicket = savedSubmission !== null && !isEditing

  return (
    <section
      aria-label="Phiếu xác nhận tham dự"
      className="relative bg-paper-stock px-5 pt-2 pb-16 sm:px-6"
    >
      {/* Continuous cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      <div className="relative">
        <header className="mb-7 text-left">
          <p className="text-[12.5px] font-medium tracking-[0.04em] text-stamp-red">
            Phản hồi tham dự
          </p>
          <h2 className="mt-1.5 font-display text-[31px] leading-[1.16] font-semibold tracking-[-0.015em] text-academic-navy">
            Bạn sẽ đến chung vui chứ?
          </h2>
        </header>

        <AnimatePresence mode="wait">
          {!showTicket ? (
            /* Restrained European Letterpress Correspondence Postcard */
            <motion.form
              key="rsvp-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: EASE_CINEMA }}
              className="relative border border-academic-navy/14 bg-[#FCFBF8] px-6 pt-6 pb-7 shadow-[0_18px_38px_-20px_rgba(27,32,41,0.16),0_4px_10px_-4px_rgba(28,30,34,0.06)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 border border-academic-navy/[0.06]"
              />

              {/* Top row: Guest Name written on fine ink line + Muted Archival Postage Stamp */}
              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 pt-1 text-left">
                  <label
                    htmlFor="rsvp-guest-name"
                    className="block text-[12px] font-medium text-ink-muted"
                  >
                    Tên của bạn
                  </label>
                  <input
                    id="rsvp-guest-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value)
                      if (nameError) setNameError('')
                    }}
                    placeholder="Viết tên của bạn..."
                    className="mt-1 w-full border-0 border-b border-academic-navy/25 bg-transparent px-0 pt-1 pb-2 font-display text-[22px] font-medium italic text-academic-navy placeholder:font-sans placeholder:text-[13.5px] placeholder:not-italic placeholder:text-ink-muted/55 focus:border-academic-navy focus:outline-none"
                  />
                  {nameError && (
                    <p className="mt-1.5 text-[12px] text-stamp-red">
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Muted monochrome-toned vintage postage stamp PNG */}
                <img
                  src="/assets/postage-stamp-rsvp.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="w-[56px] shrink-0 rotate-[1.5deg] opacity-80 grayscale-[55%] sepia-[14%] select-none drop-shadow-[0_3px_6px_rgba(27,32,41,0.14)]"
                />
              </div>

              {/* Attendance Status Buttons */}
              <div className="relative mt-6 text-left">
                <span className="block text-[12px] font-medium text-ink-muted">
                  Xác nhận của bạn
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStatus('attending')}
                    aria-pressed={status === 'attending'}
                    className={`cursor-pointer border px-3 py-2.5 text-[12.5px] leading-snug font-medium transition-colors duration-200 ${
                      status === 'attending'
                        ? 'border-academic-navy bg-academic-navy text-paper-stock'
                        : 'border-academic-navy/22 bg-transparent text-academic-navy hover:border-academic-navy/55'
                    }`}
                  >
                    Chắc chắn sẽ đến
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('declined')}
                    aria-pressed={status === 'declined'}
                    className={`cursor-pointer border px-3 py-2.5 text-[12.5px] leading-snug font-medium transition-colors duration-200 ${
                      status === 'declined'
                        ? 'border-academic-navy bg-academic-navy text-paper-stock'
                        : 'border-academic-navy/22 bg-transparent text-academic-navy hover:border-academic-navy/55'
                    }`}
                  >
                    Tiếc quá, hẹn dịp khác
                  </button>
                </div>
              </div>

              {/* Guest Count Stepper (only shown when attending) */}
              <AnimatePresence initial={false}>
                {status === 'attending' && (
                  <motion.div
                    key="guest-stepper"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: EASE_CINEMA }}
                    className="relative overflow-hidden"
                  >
                    <div className="mt-5 flex items-center justify-between border-y border-academic-navy/12 py-3.5">
                      <span className="text-[13px] font-medium text-ink-primary">
                        Số người đi cùng
                      </span>
                      <div className="inline-flex items-center border border-academic-navy/22 bg-paper-stock/40">
                        <button
                          type="button"
                          onClick={() =>
                            setGuestsCount((prev) => Math.max(1, prev - 1))
                          }
                          aria-label="Giảm số người"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-academic-navy transition-colors hover:bg-academic-navy/8 disabled:opacity-35"
                          disabled={guestsCount <= 1}
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                        <span className="min-w-[34px] text-center font-display text-[17px] font-medium text-academic-navy tabular-nums">
                          {guestsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setGuestsCount((prev) => Math.min(6, prev + 1))
                          }
                          aria-label="Tăng số người"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-academic-navy transition-colors hover:bg-academic-navy/8 disabled:opacity-35"
                          disabled={guestsCount >= 6}
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Short Wish Written Directly on Ruled Postcard Lines */}
              <div className="relative mt-5 text-left">
                <label
                  htmlFor="rsvp-wish"
                  className="block text-[12px] font-medium text-ink-muted"
                >
                  Lời chúc ngắn{' '}
                  <span className="font-normal text-ink-muted/75">
                    (tùy chọn)
                  </span>
                </label>
                <textarea
                  id="rsvp-wish"
                  rows={3}
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  placeholder="Gửi vài dòng lời chúc để lưu lại trong sổ kỷ niệm..."
                  className="ruled-notebook mt-1.5 w-full resize-none border-0 border-b border-academic-navy/22 bg-transparent px-0 py-1.5 text-[13.5px] leading-[24px] text-ink-primary placeholder:text-ink-muted/55 focus:border-academic-navy focus:outline-none"
                />
              </div>

              {/* Calm Solid Midnight Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative mt-6 w-full cursor-pointer bg-academic-navy px-5 py-3.5 text-[13px] font-medium tracking-[0.03em] text-paper-stock transition-opacity duration-200 hover:opacity-92 active:opacity-85 disabled:opacity-60"
              >
                {isSubmitting ? 'Đang tạo vé mời...' : 'Xác nhận tham dự'}
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="personalized-ticket"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: EASE_CINEMA }}
              className="relative border border-academic-navy/16 bg-[#FCFBF8] shadow-[0_20px_42px_-20px_rgba(27,32,41,0.18),0_4px_12px_-4px_rgba(28,30,34,0.07)]"
            >
              <div className="h-[4px] w-full bg-academic-navy" />

              <div className="relative px-6 pt-6 pb-7 text-left">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-medium tracking-[0.04em] text-stamp-red">
                    Vé mời cá nhân hóa
                  </span>
                  <span className="text-[13px] font-medium tracking-[0.06em] text-ink-muted tabular-nums">
                    {savedSubmission.ticketCode}
                  </span>
                </div>

                <p className="mt-3 font-display text-[30px] leading-tight font-medium italic text-academic-navy">
                  {savedSubmission.guestName}
                </p>

                <p className="mt-1.5 text-[13px] font-normal text-ink-muted">
                  {savedSubmission.status === 'attending'
                    ? `Xác nhận tham dự — ${savedSubmission.guestsCount} người`
                    : 'Đã gửi lời chúc từ xa'}
                </p>

                <div className="mt-5 space-y-2.5 border-y border-academic-navy/14 py-4 text-[13px]">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-ink-muted">Thời gian</span>
                    <span className="text-right font-medium text-ink-primary">
                      {EVENT_TICKET.dateDisplay} — 08:30
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-ink-muted">Địa điểm</span>
                    <span className="text-right font-medium text-ink-primary">
                      {EVENT_TICKET.venueName}
                    </span>
                  </div>
                </div>

                {/* Calm Deep Burgundy archival confirmation mark */}
                <motion.div
                  aria-label="Dấu xác nhận tham dự"
                  initial={{ opacity: 0, scale: 1.08, rotate: -10 }}
                  animate={{ opacity: 0.78, scale: 1, rotate: -8 }}
                  transition={{
                    delay: 0.25,
                    duration: 0.55,
                    ease: EASE_CINEMA,
                  }}
                  className="stamp-distress pointer-events-none absolute top-[62px] right-5 select-none border-[1.75px] border-stamp-red p-[2.5px] mix-blend-multiply"
                >
                  <div className="border border-stamp-red/85 px-2.5 py-1">
                    <span className="block font-sans text-[10.5px] leading-none font-semibold tracking-[0.14em] whitespace-nowrap text-stamp-red">
                      {savedSubmission.status === 'attending'
                        ? 'ĐÃ XÁC NHẬN'
                        : 'ĐÃ GỬI LỜI CHÚC'}
                    </span>
                  </div>
                </motion.div>

                <div className="mt-6 flex flex-col items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleDownloadTicket}
                    disabled={isDownloading}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-academic-navy px-5 py-3.5 text-[13px] font-medium tracking-[0.02em] text-paper-stock transition-opacity duration-200 hover:opacity-92 active:opacity-85 disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" strokeWidth={1.6} />
                    <span>
                      {isDownloading ? 'Đang xuất ảnh vé...' : 'Tải vé về lưu niệm'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleEditResponse}
                    className="cursor-pointer border-b border-ink-muted/35 pb-0.5 text-[12.5px] font-normal text-ink-muted transition-colors hover:border-academic-navy hover:text-academic-navy"
                  >
                    Chỉnh sửa phản hồi
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
