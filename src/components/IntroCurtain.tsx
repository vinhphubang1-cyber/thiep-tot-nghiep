import { useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Music } from 'lucide-react'
import { INVITATION_INFO } from '../data/invitation'

interface IntroCurtainProps {
  initialUrlName: string
  onEnter: (guestName: string) => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function IntroCurtain({ initialUrlName, onEnter }: IntroCurtainProps) {
  const [nameInput, setNameInput] = useState(initialUrlName)
  const [showError, setShowError] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const trimmedName = nameInput.trim()
  const canOpen = trimmedName.length > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canOpen) {
      setShowError(true)
      inputRef.current?.focus()
      return
    }
    onEnter(trimmedName)
  }

  return (
    <motion.div
      aria-label="Màn hình mở thiệp cá nhân hóa"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -24,
        transition: { duration: 0.6, ease: EASE_CINEMA },
      }}
      className="fixed inset-0 z-50 mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-y-auto bg-canvas text-ink shadow-[0_24px_70px_-20px_rgba(26,27,30,0.18)]"
    >
      {/* Top Bright Full-Bleed Photograph melting seamlessly into pure white */}
      <div className="relative h-[44dvh] min-h-[250px] w-full shrink-0 overflow-hidden bg-alabaster">
        <motion.img
          src={INVITATION_INFO.heroImage}
          alt="Ảnh mở đầu lễ tốt nghiệp"
          draggable={false}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: EASE_CINEMA }}
          className="editorial-photo h-full w-full object-cover object-center select-none"
        />

        {/* Whisper-light top veil only for top label readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/28 to-transparent"
        />

        {/* Silky white gradient melt into pure #FFFFFF canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent via-white/75 to-white"
        />

        <div className="absolute inset-x-0 top-5 flex items-center justify-between px-6 font-geo text-[9.5px] font-medium tracking-[0.28em] text-white/95 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)]">
          <span>YOU ARE INVITED</span>
          <span>15 · 08 · 2027</span>
        </div>
      </div>

      {/* Lower Luminous Pure-White Personalization Form */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.12, ease: EASE_CINEMA }}
        className="relative -mt-12 flex flex-1 flex-col items-center justify-between px-7 pb-9 text-center"
      >
        <div className="flex w-full flex-col items-center">
          {/* Flowing Calligraphy + Ultra-Light Sleek Geometric Sans Title */}
          <p className="font-script text-[58px] leading-[0.82] text-champagne drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
            {INVITATION_INFO.scriptTitle}
          </p>

          <h1 className="mt-2 font-geo text-[22px] leading-snug font-extralight tracking-[0.34em] text-ink uppercase">
            {INVITATION_INFO.vietnameseTitle}
          </h1>

          <div className="my-5 h-[1px] w-10 bg-champagne/45" />

          {/* Required Guest Name Input directly beneath "Trân trọng kính mời" */}
          <label
            htmlFor="intro-guest-name"
            className="font-geo text-[10px] font-medium tracking-[0.28em] text-muted uppercase"
          >
            Trân trọng kính mời
          </label>

          <div className="mt-2.5 w-full max-w-[270px]">
            <input
              ref={inputRef}
              id="intro-guest-name"
              type="text"
              autoComplete="name"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value)
                if (showError) setShowError(false)
              }}
              placeholder="Nhập tên của bạn..."
              className="w-full border-0 border-b border-ink/20 bg-transparent px-2 py-2 text-center font-serif text-[28px] leading-snug font-light italic text-ink placeholder:font-sans placeholder:text-[13.5px] placeholder:font-light placeholder:not-italic placeholder:text-muted/55 focus:border-champagne focus:outline-none"
            />
            <div className="mt-1.5 min-h-[18px]">
              {showError ? (
                <p className="text-[11.5px] font-normal text-accent-wine">
                  Nhập tên của bạn để cá nhân hóa thiệp mời nhé
                </p>
              ) : (
                <p className="text-[11px] font-light text-muted/75">
                  Tên bạn sẽ được in riêng lên thiệp và vé mời
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sleek Enter CTA (activates cleanly once name is provided) */}
        <div className="mt-6 flex w-full flex-col items-center gap-3">
          <motion.button
            type="submit"
            whileTap={canOpen ? { scale: 0.97 } : undefined}
            className={`inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 font-geo text-[11px] font-medium tracking-[0.22em] uppercase transition-all ${
              canOpen
                ? 'cursor-pointer bg-obsidian text-white shadow-[0_12px_28px_-10px_rgba(26,27,30,0.45)] hover:opacity-92'
                : 'cursor-not-allowed bg-obsidian/28 text-white/90'
            }`}
          >
            <Music
              className="h-3.5 w-3.5 text-champagne-soft"
              strokeWidth={1.7}
            />
            <span>Mở thiệp mời</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
          </motion.button>

          <p className="font-geo text-[9.5px] font-normal tracking-[0.24em] text-muted/65 uppercase">
            {INVITATION_INFO.university}
          </p>
        </div>
      </motion.form>
    </motion.div>
  )
}
