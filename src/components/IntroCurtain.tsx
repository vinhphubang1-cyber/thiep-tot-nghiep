import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Music } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playPaperSlide } from '../utils/soundEffects'

interface IntroCurtainProps {
  guestName: string
  isVerifying?: boolean
  onPrepareEnter: () => void
  onEnterComplete: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function IntroCurtain({
  guestName,
  isVerifying = false,
  onPrepareEnter,
  onEnterComplete,
}: IntroCurtainProps) {
  const { config } = useInvitationConfig()
  const [isSplitting, setIsSplitting] = useState(false)

  const displayName = guestName.trim() || config.defaultGuestName
  const canOpen = !isVerifying && displayName.length > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isSplitting || !canOpen) return

    // Trigger background audio + subtle hardcover slide sound synchronously on user gesture
    onPrepareEnter()
    playPaperSlide()
    setIsSplitting(true)

    window.setTimeout(() => {
      onEnterComplete()
    }, 920)
  }

  return (
    <div
      aria-label="Màn hình mở thiệp cá nhân hóa"
      className="fixed inset-0 z-50 mx-auto w-full max-w-[430px] overflow-hidden"
    >
      {/* Left Hardcover Split Door (seamless when closed, crisp champagne edge only while parting) */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%' }}
        animate={isSplitting ? { x: '-104%' } : { x: '0%' }}
        transition={{ duration: 0.78, delay: 0.14, ease: EASE_CINEMA }}
        className={`pointer-events-none absolute inset-y-0 left-0 bg-canvas ${
          isSplitting
            ? 'w-1/2 border-r border-champagne/35 shadow-[8px_0_32px_rgba(26,27,30,0.14)]'
            : 'w-[calc(50%+1px)]'
        }`}
      />

      {/* Right Hardcover Split Door */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%' }}
        animate={isSplitting ? { x: '104%' } : { x: '0%' }}
        transition={{ duration: 0.78, delay: 0.14, ease: EASE_CINEMA }}
        className={`pointer-events-none absolute inset-y-0 right-0 bg-canvas ${
          isSplitting
            ? 'w-1/2 border-l border-champagne/35 shadow-[-8px_0_32px_rgba(26,27,30,0.14)]'
            : 'w-[calc(50%+1px)]'
        }`}
      />

      {/* Luminous Golden Center Crease Line flashing gently right before doors part */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scaleY: 0 }}
        animate={
          isSplitting
            ? { opacity: [0, 0.95, 0], scaleY: [0.15, 1, 1] }
            : { opacity: 0, scaleY: 0 }
        }
        transition={{ duration: 0.42, ease: EASE_CINEMA }}
        className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[1.5px] -translate-x-1/2 origin-center bg-gradient-to-b from-transparent via-champagne to-transparent shadow-[0_0_16px_rgba(184,151,104,0.8)]"
      />

      {/* Foreground Luminous Cover Content (dissolves smoothly into the parting doors) */}
      <motion.div
        animate={
          isSplitting
            ? { opacity: 0, scale: 0.96, filter: 'blur(3px)' }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: 0.28, ease: EASE_CINEMA }}
        className="relative z-10 flex h-full w-full flex-col overflow-y-auto overscroll-contain text-ink"
      >
        {/* Top Bright Full-Bleed Photograph with continuous Ken Burns cinema motion */}
        <div className="relative h-[44dvh] min-h-[250px] w-full shrink-0 overflow-hidden bg-alabaster">
          <motion.div
            initial={{ scale: 1.1, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: EASE_CINEMA }}
            className="h-full w-full"
          >
            <img
              src={getDisplayImageSrc(config.introCoverImage || config.heroImage)}
              alt="Kỷ vật bằng cử nhân, dải sash đỏ và hoa tốt nghiệp"
              draggable={false}
              fetchPriority="high"
              decoding="async"
              className="editorial-photo animate-ken-burns h-full w-full object-cover object-[50%_65%] select-none"
            />
          </motion.div>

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

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: EASE_CINEMA }}
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
            className="absolute inset-x-0 flex items-center justify-between px-6 font-geo text-[9.5px] font-medium tracking-[0.28em] text-white/95 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)]"
          >
            <span>YOU ARE INVITED</span>
            <span>{config.dateDots}</span>
          </motion.div>
        </div>

        {/* Lower Luminous Pure-White Invitation Cover with Staggered Editorial Reveal */}
        <form
          onSubmit={handleSubmit}
          style={{
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 32px)',
          }}
          className="relative -mt-12 flex flex-1 flex-col items-center justify-between px-7 text-center"
        >
          <div className="flex w-full flex-col items-center">
            {/* Flowing Calligraphy Script Rise */}
            <motion.p
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.12, ease: EASE_CINEMA }}
              className="font-script text-[58px] leading-[0.82] text-champagne drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]"
            >
              {config.scriptTitle}
            </motion.p>

            {/* Wide-Tracked Geometric Title Settle */}
            <motion.h1
              initial={{ opacity: 0, y: 12, letterSpacing: '0.46em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.34em' }}
              transition={{ duration: 0.95, delay: 0.24, ease: EASE_CINEMA }}
              className="mt-2 font-geo text-[22px] leading-snug font-extralight text-ink uppercase"
            >
              {config.vietnameseTitle}
            </motion.h1>

            {/* Champagne Hairline Draw */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.38, ease: EASE_CINEMA }}
              className="my-5 h-[1px] w-12 origin-center bg-champagne/55"
            />

            {/* Fixed Personalized Guest Name directly beneath "Trân trọng kính mời" */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.42, ease: EASE_CINEMA }}
              className="flex w-full flex-col items-center"
            >
              <p className="font-geo text-[10px] font-medium tracking-[0.28em] text-muted uppercase">
                Trân trọng kính mời
              </p>

              <div className="mt-2.5 w-full max-w-[280px]">
                {isVerifying ? (
                  <div
                    aria-label="Đang chuẩn bị thiệp mời"
                    className="flex min-h-[54px] items-center justify-center border-b border-champagne/35 px-2 py-2"
                  >
                    <span className="h-5 w-40 animate-pulse rounded-full bg-champagne-soft/45" />
                  </div>
                ) : (
                  <div
                    aria-label={`Khách mời: ${displayName}`}
                    className="w-full border-b border-champagne/45 px-2 py-2 text-center font-serif text-[30px] leading-snug font-light italic text-ink select-none"
                  >
                    {displayName}
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sleek Enter CTA with Luxury Metallic Sheen */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.54, ease: EASE_CINEMA }}
            className="mt-6 flex w-full flex-col items-center gap-3"
          >
            <motion.button
              type="submit"
              disabled={isSplitting || !canOpen}
              whileHover={canOpen ? { y: -2, scale: 1.02 } : undefined}
              whileTap={canOpen ? { scale: 0.96 } : undefined}
              className={`inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 font-geo text-[11px] font-medium tracking-[0.22em] uppercase transition-all ${
                canOpen
                  ? 'cta-sheen cursor-pointer bg-obsidian text-white shadow-[0_14px_30px_-10px_rgba(26,27,30,0.48)]'
                  : 'cursor-wait bg-obsidian/35 text-white/90'
              }`}
            >
              <Music
                className="h-3.5 w-3.5 text-champagne-soft"
                strokeWidth={1.7}
              />
              <span>Mở thiệp mời</span>
              <motion.span
                animate={canOpen ? { x: [0, 3.5, 0] } : { x: 0 }}
                transition={
                  canOpen
                    ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                    : undefined
                }
                className="inline-flex items-center"
              >
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </motion.span>
            </motion.button>

            <p className="font-geo text-[9.5px] font-normal tracking-[0.24em] text-muted/65 uppercase">
              {config.university}
            </p>
          </motion.div>
        </form>
      </motion.div>
    </div>
  )
}
