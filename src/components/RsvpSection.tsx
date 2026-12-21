import { useState, type FormEvent } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Minus, Plus } from 'lucide-react'
import { EVENT_TICKET, type GuestbookWish } from '../data/invitation'
import {
  loadSavedRsvp,
  submitRsvp,
  type AttendanceStatus,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import { playStampThud } from '../utils/soundEffects'
import { downloadGuestTicketPng } from '../utils/ticketCanvas'

interface RsvpSectionProps {
  initialGuestName: string
  onWishesUpdated: (wishes: GuestbookWish[]) => void
}

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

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
      setNameError('Cho mình biết tên của bạn nhé.')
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

      window.setTimeout(() => {
        playStampThud()
      }, 240)

      confetti({
        particleCount: 52,
        spread: 66,
        startVelocity: 30,
        origin: { y: 0.72 },
        colors: ['#1B2A4A', '#B83B2A', '#C89B3C', '#F4EFE6'],
        scalar: 0.88,
        ticks: 170,
      })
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
        {/* Section Heading */}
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
            /* Authentic Letterpress Correspondence Postcard Form */
            <motion.form
              key="rsvp-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_STUDIO }}
              className="relative border border-academic-navy/16 bg-[#FFFDF9] px-6 pt-6 pb-7 shadow-[0_18px_36px_-18px_rgba(27,42,74,0.18),0_4px_10px_-4px_rgba(31,36,45,0.07)]"
            >
              {/* Subtle double inner correspondence postcard frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 border border-academic-navy/[0.06]"
              />

              {/* Top row: Guest Name written on fine ink line + Real Vintage Postage Stamp */}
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
                    className="mt-1 w-full border-0 border-b border-academic-navy/30 bg-transparent px-0 pt-1 pb-2 font-display text-[22px] font-medium italic text-academic-navy placeholder:font-sans placeholder:text-[13.5px] placeholder:not-italic placeholder:text-ink-muted/55 focus:border-academic-navy focus:outline-none"
                  />
                  {nameError && (
                    <p className="mt-1.5 text-[12px] text-stamp-red">
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Real scalloped commemorative postage stamp PNG */}
                <img
                  src="/assets/postage-stamp-rsvp.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="w-[58px] shrink-0 rotate-[2deg] select-none drop-shadow-[0_4px_8px_rgba(27,42,74,0.18)]"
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
                    className={`cursor-pointer border px-3 py-2.5 text-[12.5px] leading-snug font-medium transition-colors ${
                      status === 'attending'
                        ? 'border-academic-navy bg-academic-navy text-paper-stock'
                        : 'border-academic-navy/25 bg-transparent text-academic-navy hover:border-academic-navy/60'
                    }`}
                  >
                    Chắc chắn sẽ đến
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('declined')}
                    aria-pressed={status === 'declined'}
                    className={`cursor-pointer border px-3 py-2.5 text-[12.5px] leading-snug font-medium transition-colors ${
                      status === 'declined'
                        ? 'border-academic-navy bg-academic-navy text-paper-stock'
                        : 'border-academic-navy/25 bg-transparent text-academic-navy hover:border-academic-navy/60'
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
                    transition={{ duration: 0.25, ease: EASE_STUDIO }}
                    className="relative overflow-hidden"
                  >
                    <div className="mt-5 flex items-center justify-between border-y border-academic-navy/12 py-3.5">
                      <span className="text-[13px] font-medium text-ink-primary">
                        Số người đi cùng
                      </span>
                      <div className="inline-flex items-center border border-academic-navy/25 bg-paper-stock/40">
                        <button
                          type="button"
                          onClick={() =>
                            setGuestsCount((prev) => Math.max(1, prev - 1))
                          }
                          aria-label="Giảm số người"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-academic-navy transition-colors hover:bg-academic-navy/10 disabled:opacity-35"
                          disabled={guestsCount <= 1}
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                        <span className="min-w-[34px] text-center font-display text-[17px] font-semibold text-academic-navy tabular-nums">
                          {guestsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setGuestsCount((prev) => Math.min(6, prev + 1))
                          }
                          aria-label="Tăng số người"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-academic-navy transition-colors hover:bg-academic-navy/10 disabled:opacity-35"
                          disabled={guestsCount >= 6}
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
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
                  placeholder="Nhắn vài lời gửi tân cử nhân để dán lên tường lưu bút..."
                  className="ruled-notebook mt-1.5 w-full resize-none border-0 border-b border-academic-navy/25 bg-transparent px-0 py-1.5 text-[13.5px] leading-[24px] text-ink-primary placeholder:text-ink-muted/55 focus:border-academic-navy focus:outline-none"
                />
              </div>

              {/* Primary Solid Navy Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="relative mt-6 w-full cursor-pointer bg-academic-navy px-5 py-3.5 text-[13.5px] font-medium tracking-[0.03em] text-paper-stock transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {isSubmitting ? 'Đang tạo vé mời...' : 'Xác nhận tham dự'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="personalized-ticket"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: EASE_STUDIO }}
              className="relative border border-academic-navy/18 bg-[#FFFDF9] shadow-[0_20px_40px_-18px_rgba(27,42,74,0.2),0_4px_12px_-4px_rgba(31,36,45,0.08)]"
            >
              {/* Crisp thin Navy header bar */}
              <div className="h-[5px] w-full bg-academic-navy" />

              <div className="relative px-6 pt-6 pb-7 text-left">
                {/* Top row: Label & Guest Code (#018) */}
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-medium tracking-[0.04em] text-stamp-red">
                    Vé mời cá nhân hóa
                  </span>
                  <span className="text-[13px] font-semibold tracking-[0.06em] text-ink-muted tabular-nums">
                    {savedSubmission.ticketCode}
                  </span>
                </div>

                {/* Guest Name */}
                <p className="mt-3 font-display text-[30px] leading-tight font-semibold italic text-academic-navy">
                  {savedSubmission.guestName}
                </p>

                <p className="mt-1.5 text-[13px] font-normal text-ink-muted">
                  {savedSubmission.status === 'attending'
                    ? `Xác nhận tham dự — ${savedSubmission.guestsCount} người`
                    : 'Đã gửi lời chúc từ xa'}
                </p>

                {/* Ceremony Details inside Personalized Ticket */}
                <div className="mt-5 space-y-2.5 border-y border-academic-navy/15 py-4 text-[13px]">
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

                {/* Tilted Red Rubber Stamp ("ĐÃ CHỐT KÈO") */}
                <motion.div
                  aria-label="Con dấu Đã chốt kèo"
                  initial={{ opacity: 0, scale: 1.9, rotate: -18 }}
                  animate={{ opacity: 0.85, scale: 1, rotate: -11 }}
                  transition={{
                    delay: 0.22,
                    type: 'spring',
                    stiffness: 420,
                    damping: 22,
                    opacity: { delay: 0.22, duration: 0.14 },
                  }}
                  className="stamp-distress pointer-events-none absolute top-[62px] right-5 select-none border-[2px] border-stamp-red p-[2.5px] mix-blend-multiply"
                >
                  <div className="border border-stamp-red/90 px-2.5 py-1">
                    <span className="block font-sans text-[11px] leading-none font-bold tracking-[0.12em] whitespace-nowrap text-stamp-red">
                      {savedSubmission.status === 'attending'
                        ? 'ĐÃ CHỐT KÈO'
                        : 'ĐÃ GỬI LỜI CHÚC'}
                    </span>
                  </div>
                </motion.div>

                {/* Download Story PNG Ticket + Edit link */}
                <div className="mt-6 flex flex-col items-center gap-3.5">
                  <motion.button
                    type="button"
                    onClick={handleDownloadTicket}
                    disabled={isDownloading}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-academic-navy px-5 py-3.5 text-[13px] font-medium tracking-[0.02em] text-paper-stock transition-opacity hover:opacity-95 disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" strokeWidth={1.7} />
                    <span>
                      {isDownloading ? 'Đang xuất ảnh vé...' : 'Tải vé về lưu niệm'}
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={handleEditResponse}
                    className="cursor-pointer border-b border-ink-muted/40 pb-0.5 text-[12.5px] font-normal text-ink-muted transition-colors hover:border-academic-navy hover:text-academic-navy"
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
