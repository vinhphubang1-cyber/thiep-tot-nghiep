import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { INVITATION_INFO } from '../data/invitation'

interface EnvelopeSceneProps {
  guestName: string
  onOpenStart: () => void
  onOpenComplete: () => void
}

type EnvelopePhase = 'sealed' | 'unsealing' | 'sliding'

export function EnvelopeScene({
  guestName,
  onOpenStart,
  onOpenComplete,
}: EnvelopeSceneProps) {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed')
  const fullTypewriterText = `${INVITATION_INFO.envelopePrefix} ${guestName}`
  const [typedCount, setTypedCount] = useState(0)

  useEffect(() => {
    setTypedCount(0)
    const startTimer = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= fullTypewriterText.length) {
            window.clearInterval(interval)
            return prev
          }
          return prev + 1
        })
      }, 42)

      return () => window.clearInterval(interval)
    }, 280)

    return () => window.clearTimeout(startTimer)
  }, [fullTypewriterText])

  const handleOpenEnvelope = () => {
    if (phase !== 'sealed') return
    onOpenStart()
    setPhase('unsealing')

    window.setTimeout(() => {
      setPhase('sliding')
    }, 460)

    window.setTimeout(() => {
      onOpenComplete()
    }, 1180)
  }

  const isFlapOpen = phase === 'unsealing' || phase === 'sliding'
  const isCardSliding = phase === 'sliding'

  return (
    <motion.section
      aria-label="Mở phong bì thư mời lễ tốt nghiệp"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -18, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } }}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-6 py-7 sm:min-h-[820px]"
    >
      {/* Subtle archival paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-50 mix-blend-multiply"
      />

      {/* Top editorial dispatch masthead */}
      <header className="relative flex items-center justify-between border-b border-academic-navy/85 pb-2.5">
        <span className="font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-academic-navy">
          {INVITATION_INFO.editionTitle}
        </span>
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-stamp-red">
          BẢN IN RIÊNG
        </span>
      </header>

      {/* Center tilted Academic Navy envelope */}
      <div className="relative my-auto flex flex-col items-center py-8">
        <p className="mb-7 self-start font-hand text-[19px] leading-snug text-ink-muted -rotate-1">
          Có một hồ sơ kỷ niệm vừa được gửi đến tay bạn...
        </p>

        {/* Perspective stage for 3D flap & sliding invitation sheet */}
        <motion.div
          className="relative w-full max-w-[356px]"
          style={{ perspective: 1100 }}
          initial={{ opacity: 0, y: 20, rotate: -3.5 }}
          animate={
            isCardSliding
              ? { opacity: 1, y: 24, rotate: 0 }
              : { opacity: 1, y: 0, rotate: -2.2 }
          }
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Inner cream invitation card sliding up out of the Navy envelope */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-3 z-10 border border-academic-navy/20 bg-paper-stock px-5 py-5 shadow-[0_10px_28px_-10px_rgba(27,42,74,0.3)]"
            initial={{ y: 8, opacity: 0 }}
            animate={
              isCardSliding
                ? { y: -158, opacity: 1, scale: 1.03 }
                : isFlapOpen
                  ? { y: -28, opacity: 1, scale: 0.98 }
                  : { y: 8, opacity: 0, scale: 0.96 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-academic-navy/60 pb-1.5">
              <span className="font-mono text-[8.5px] tracking-[0.14em] text-academic-navy">
                {INVITATION_INFO.archiveHeader}
              </span>
              <span className="font-mono text-[8.5px] font-semibold text-stamp-red">
                NO. 26
              </span>
            </div>
            <p className="mt-3 font-mono text-[9px] tracking-[0.2em] text-stamp-red">
              {INVITATION_INFO.eyebrow}
            </p>
            <p className="mt-0.5 font-display text-[22px] font-bold tracking-[-0.01em] text-academic-navy">
              {INVITATION_INFO.title}
            </p>
            <p className="mt-2 font-mono text-[9.5px] text-ink-muted">
              {INVITATION_INFO.dateLabel} • {INVITATION_INFO.timeLabel}
            </p>
          </motion.div>

          {/* Main Academic Navy Envelope Body */}
          <div className="envelope-shadow relative z-20 overflow-visible rounded-[3px] border border-[#2C3F69] bg-academic-navy">
            {/* Subtle paper grain on envelope surface */}
            <div
              aria-hidden="true"
              className="paper-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
            />

            {/* Envelope Top Flap (opens in 3D when unsealing) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none relative z-30 h-[116px] w-full origin-top"
              style={{ transformStyle: 'preserve-3d' }}
              animate={isFlapOpen ? { rotateX: -172 } : { rotateX: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Outer triangular flap */}
              <div
                className="absolute inset-0 bg-[#22345B]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 96%)',
                  boxShadow: 'inset 0 -1px 0 rgba(200, 155, 60, 0.28)',
                }}
              />
              {/* Subtle gold crease line along V-fold */}
              <svg
                viewBox="0 0 360 116"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <polyline
                  points="0,0 180,111 360,0"
                  fill="none"
                  stroke="#C89B3C"
                  strokeOpacity="0.34"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            {/* Minimalist Postage Stamp at Top-Right of Envelope */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 right-3.5 z-40 flex items-center gap-1.5"
            >
              {/* Postal cancellation ink waves */}
              <div className="flex flex-col gap-[3px] opacity-60">
                <span className="block h-[1px] w-6 bg-antique-gold" />
                <span className="block h-[1px] w-5 bg-antique-gold" />
                <span className="block h-[1px] w-6 bg-antique-gold" />
              </div>

              {/* Perforated cream stamp */}
              <div className="postage-frame bg-paper-stock p-[4px] shadow-[0_2px_6px_rgba(15,23,42,0.35)]">
                <div className="flex h-[54px] w-[46px] flex-col items-center justify-between border border-academic-navy/70 bg-paper-stock px-1 py-1 text-center">
                  <span className="font-mono text-[6px] font-semibold tracking-[0.12em] text-stamp-red">
                    POST
                  </span>
                  <span className="font-display text-[13px] leading-none font-bold text-academic-navy">
                    26
                  </span>
                  <span className="font-mono text-[5.5px] leading-[1.15] font-semibold tracking-[0.06em] text-academic-navy">
                    CLASS OF
                    <br />
                    2026
                  </span>
                </div>
              </div>
            </div>

            {/* Wax Seal Button positioned right at the flap tip */}
            <div className="relative z-40 -mt-[34px] flex justify-center">
              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                disabled={phase !== 'sealed'}
                aria-label="Chạm vào dấu sáp đỏ 26 để mở thư"
                className="wax-seal-surface group relative flex h-[64px] w-[64px] cursor-pointer items-center justify-center rounded-full border-2 border-[#D86554]/55 text-paper-stock focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-academic-navy"
                whileHover={phase === 'sealed' ? { scale: 1.07 } : undefined}
                whileTap={phase === 'sealed' ? { scale: 0.93 } : undefined}
                animate={
                  phase !== 'sealed'
                    ? { scale: 0.72, opacity: 0, rotate: -14 }
                    : { scale: [1, 1.03, 1], opacity: 1, rotate: 0 }
                }
                transition={
                  phase !== 'sealed'
                    ? { duration: 0.24, ease: 'easeOut' }
                    : {
                        scale: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                      }
                }
              >
                {/* Embossed inner wax ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-full border border-[#F4EFE6]/35"
                />
                <span className="font-display text-[23px] leading-none font-bold tracking-[0.03em] text-[#F8EFE2] drop-shadow-[0_1px_1px_rgba(70,16,10,0.65)]">
                  26
                </span>
              </motion.button>
            </div>

            {/* Typewriter Addressee Block on Envelope Face */}
            <div className="relative z-20 px-5 pt-5 pb-6">
              <div className="border-t border-antique-gold/30 pt-4">
                <p className="min-h-[44px] font-mono text-[12px] leading-[1.65] font-medium tracking-[0.06em] text-paper-stock/95">
                  <span>{fullTypewriterText.slice(0, typedCount)}</span>
                  <motion.span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-[13px] w-[6px] translate-y-[2px] bg-antique-gold"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
                  />
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-paper-stock/15 pt-2.5">
                  <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-antique-gold/85">
                    ACADEMIC DISPATCH • 2026
                  </span>
                  <span className="font-hand text-[14px] text-paper-stock/70">
                    Kính gửi tận tay
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Prompt beneath the envelope */}
        <motion.button
          type="button"
          onClick={handleOpenEnvelope}
          disabled={phase !== 'sealed'}
          className="mt-8 inline-flex cursor-pointer items-center gap-2 border-b border-stamp-red/50 pb-1 font-mono text-[11.5px] font-medium tracking-[0.08em] text-ink-primary transition-colors hover:border-stamp-red hover:text-stamp-red"
          animate={phase === 'sealed' ? { opacity: [0.7, 1, 0.7] } : { opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full bg-stamp-red"
          />
          <span>{INVITATION_INFO.envelopeHint}</span>
        </motion.button>
      </div>

      {/* Bottom archival index line */}
      <footer className="relative flex items-center justify-between border-t border-academic-navy/25 pt-3 font-mono text-[9.5px] tracking-[0.14em] text-ink-muted">
        <span>{INVITATION_INFO.university}</span>
        <span>VOL. 04</span>
      </footer>
    </motion.section>
  )
}
