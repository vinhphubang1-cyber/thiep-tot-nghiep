import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUp, Sparkles } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  COMMUNITY_REACTIONS,
  type GuestbookWish,
} from '../data/invitation'
import {
  fetchReactionCountsFromDb,
  incrementReactionInDb,
} from '../lib/rsvpApi'
import { playQuietPress } from '../utils/soundEffects'

interface ClosingPortraitProps {
  wishes: GuestbookWish[]
  onOpenRsvp: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

const SEAL_SPARKLES = [
  { id: 0, dx: -34, dy: -28, size: 5, color: '#B89768' },
  { id: 1, dx: -14, dy: -42, size: 4, color: '#8C3B3A' },
  { id: 2, dx: 12, dy: -44, size: 6, color: '#E8D9BF' },
  { id: 3, dx: 34, dy: -26, size: 4, color: '#B89768' },
  { id: 4, dx: 38, dy: 4, size: 5, color: '#8C3B3A' },
  { id: 5, dx: -36, dy: 6, size: 4, color: '#E8D9BF' },
  { id: 6, dx: 20, dy: 30, size: 4, color: '#B89768' },
  { id: 7, dx: -22, dy: 28, size: 5, color: '#8C3B3A' },
] as const

function deriveMonogram(fullName: string): string {
  const words = fullName
    .replace(/[[\]]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return '26'
  return words
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export function ClosingPortrait({ wishes, onOpenRsvp }: ClosingPortraitProps) {
  const { config } = useInvitationConfig()
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>(
    () => {
      const defaults: Record<string, number> = {}
      COMMUNITY_REACTIONS.forEach((item) => {
        defaults[item.id] = item.baseCount
      })
      return defaults
    },
  )
  const [tappedIds, setTappedIds] = useState<Record<string, boolean>>({})
  const [sealBurstKey, setSealBurstKey] = useState(0)
  const [sealPressed, setSealPressed] = useState(false)

  useEffect(() => {
    let active = true
    void fetchReactionCountsFromDb().then(({ reactions }) => {
      if (active) setReactionCounts(reactions)
    })
    return () => {
      active = false
    }
  }, [])

  const footerRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })

  // Subtle magazine parallax on the arched photograph and background watermark
  const portraitScale = useTransform(footerProgress, [0, 1], [1.08, 1.01])
  const watermarkX = useTransform(footerProgress, [0, 1], [-22, 22])

  const monogram = useMemo(
    () => deriveMonogram(config.graduateName),
    [config.graduateName],
  )

  const handleTapReaction = (id: string) => {
    setReactionCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
    setTappedIds((prev) => ({ ...prev, [id]: true }))
    playQuietPress()
    void incrementReactionInDb(id).then((dbCount) => {
      if (typeof dbCount === 'number') {
        setReactionCounts((prev) => ({ ...prev, [id]: dbCount }))
      }
    })
  }

  const handleTapWaxSeal = () => {
    playQuietPress()
    setSealPressed(true)
    setSealBurstKey((prev) => prev + 1)
  }

  const handleScrollTop = () => {
    playQuietPress()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-canvas">
      {/* Sleek Modern Guestbook + Community Reactions on Soft Alabaster */}
      <section
        aria-label="Lời chúc và cảm xúc từ bạn bè"
        className="bg-alabaster px-6 pt-14 pb-10 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
        >
          <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
            GUESTBOOK · LỜI CHÚC & CẢM XÚC
          </p>
          <h2 className="mt-1.5 font-serif text-[28px] font-light text-ink">
            Đôi lời gửi gắm
          </h2>
        </motion.div>

        {/* Expressive Live Community Reaction Wall */}
        <div
          aria-label="Thả nhanh cảm xúc chúc mừng"
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
        >
          {COMMUNITY_REACTIONS.map((item) => {
            const count = reactionCounts[item.id] ?? item.baseCount
            const tapped = Boolean(tappedIds[item.id])
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => handleTapReaction(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-all ${
                  tapped
                    ? 'border-obsidian bg-obsidian text-champagne-soft shadow-sm'
                    : 'border-ink/12 bg-canvas text-ink/85 hover:border-champagne'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-geo text-[10.5px] tabular-nums ${
                    tapped ? 'text-white/80' : 'text-champagne'
                  }`}
                >
                  {count}
                </span>
              </motion.button>
            )
          })}
        </div>

        {/* Horizontal Editorial Guestbook Wall (with Optional Throwback Photos + Role Tags + Real Signatures) */}
        <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 text-left">
          {wishes.map((wish) => (
            <motion.article
              key={wish.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_CINEMA }}
              whileHover={{ y: -3 }}
              className="flex w-[274px] shrink-0 snap-center flex-col justify-between rounded-[10px] border border-ink/6 bg-canvas p-4 shadow-[0_10px_26px_-14px_rgba(26,27,30,0.14)] transition-shadow hover:shadow-[0_16px_30px_-14px_rgba(26,27,30,0.2)]"
            >
              <div>
                {wish.photoDataUrl && (
                  <div className="mb-3 aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-alabaster">
                    <img
                      src={wish.photoDataUrl}
                      alt={`Ảnh kỷ niệm từ ${wish.author}`}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                )}

                {wish.roleTag && (
                  <span className="mb-2 inline-block rounded-full bg-alabaster px-2.5 py-0.5 font-geo text-[9.5px] font-medium tracking-[0.12em] text-champagne uppercase">
                    {wish.roleTag}
                  </span>
                )}

                <p className="text-[13px] leading-[1.7] font-light text-ink/85">
                  “{wish.message}”
                </p>
              </div>

              <div className="mt-4 flex flex-col items-end">
                {wish.signatureDataUrl && (
                  <img
                    src={wish.signatureDataUrl}
                    alt={`Chữ ký tay của ${wish.author}`}
                    className="mb-1 h-10 max-w-[160px] object-contain object-right opacity-90"
                  />
                )}
                <p className="text-right font-serif text-[16px] font-light italic text-champagne">
                  — {wish.author}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.button
          type="button"
          onClick={onOpenRsvp}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          className="cta-sheen mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-obsidian px-7 py-3 font-geo text-[10.5px] font-medium tracking-[0.2em] text-white uppercase shadow-[0_12px_26px_-10px_rgba(26,27,30,0.45)] transition-opacity hover:opacity-95"
        >
          Gửi lời chúc, ảnh & ký lưu bút
        </motion.button>
      </section>

      {/* Bright Modern Editorial Closing Finale: Architectural Arch Window + Curved Orbit Text + Interactive Wax Seal */}
      <footer
        ref={footerRef}
        aria-label="Lời cảm ơn kết thiệp"
        className="relative w-full overflow-hidden border-t border-champagne/22 bg-canvas px-6 pt-14 pb-28 text-center text-ink"
      >
        {/* Whisper-light ambient warm glow behind arch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-radial from-champagne-soft/40 via-alabaster/30 to-transparent blur-3xl"
        />

        {/* Oversized faint editorial watermark drifting horizontally with scroll */}
        <motion.span
          aria-hidden="true"
          style={{ x: watermarkX }}
          className="pointer-events-none absolute top-8 left-1/2 -translate-x-1/2 font-serif text-[58px] leading-none font-light tracking-[0.16em] whitespace-nowrap text-ink/[0.038] uppercase select-none will-change-transform"
        >
          THANK YOU
        </motion.span>

        {/* CineLove-style 3-part micro header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: EASE_CINEMA }}
          className="relative flex items-center justify-between px-1 font-geo text-[8.5px] font-medium tracking-[0.26em] text-champagne uppercase"
        >
          <span>THE FINALE</span>
          <span className="h-1 w-1 rotate-45 bg-accent-wine/65" />
          <span>LỜI CẢM ƠN</span>
        </motion.div>

        {/* Architectural Arch Portrait Stage with Curved SVG Orbit Text & Embossed Wax Seal */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="relative mx-auto mt-10 w-[312px]"
        >
          {/* Curved SVG Typography hugging the outer arch dome */}
          <svg
            aria-hidden="true"
            viewBox="0 0 312 168"
            className="pointer-events-none absolute -top-6 left-1/2 z-10 w-[312px] -translate-x-1/2 overflow-visible"
          >
            <defs>
              <path
                id="closing-arch-orbit"
                d="M 15.15 126.06 A 144 144 0 0 1 296.85 126.06"
              />
            </defs>
            <text
              fill="#B89768"
              fontSize="8.5"
              fontFamily="Manrope, sans-serif"
              fontWeight="500"
              letterSpacing="2.8"
            >
              <textPath
                href="#closing-arch-orbit"
                startOffset="50%"
                textAnchor="middle"
              >
                ✦ FOUR YEARS OF YOUTH · THE NEXT CHAPTER ✦
              </textPath>
            </text>
          </svg>

          {/* Subtle vertical Kinfolk editorial side margin note */}
          <span
            aria-hidden="true"
            style={{ writingMode: 'vertical-rl' }}
            className="pointer-events-none absolute bottom-12 left-0.5 rotate-180 font-geo text-[8px] font-medium tracking-[0.26em] text-muted/55 uppercase select-none"
          >
            CHAPTER 04 · NEW HORIZON
          </span>

          {/* Double-Hairline Champagne Arch Frame with White Museum Mat */}
          <div className="relative mx-auto w-[264px] rounded-t-[136px] rounded-b-[16px] border border-champagne/48 bg-canvas p-2.5 shadow-[0_24px_56px_-26px_rgba(26,27,30,0.22)]">
            <div className="relative h-[354px] w-full overflow-hidden rounded-t-[124px] rounded-b-[10px] bg-alabaster">
              <motion.div
                style={{ scale: portraitScale }}
                className="h-full w-full will-change-transform"
              >
                <img
                  src={config.closingImage}
                  alt="Khoảnh khắc hướng về mái trường HUB khép lại bốn năm đại học"
                  loading="lazy"
                  decoding="async"
                  className="editorial-photo animate-ken-burns h-full w-full object-cover object-[50%_50%]"
                />
              </motion.div>

              {/* Delicate inner golden hairline tracing the arch inside the print */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-t-[116px] rounded-b-[6px] border border-white/45"
              />
            </div>

            {/* Interactive Embossed Burgundy Wax Seal Monogram pinned at bottom-right corner */}
            <div className="absolute -right-3.5 -bottom-5 z-20">
              <AnimatePresence>
                {sealBurstKey > 0 && (
                  <div
                    key={`burst-${sealBurstKey}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    {SEAL_SPARKLES.map((sp) => (
                      <motion.span
                        key={sp.id}
                        initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                        animate={{
                          x: sp.dx,
                          y: sp.dy,
                          scale: [0.6, 1.15, 0],
                          opacity: [1, 0.9, 0],
                        }}
                        transition={{ duration: 0.72, ease: EASE_CINEMA }}
                        style={{
                          width: sp.size,
                          height: sp.size,
                          backgroundColor: sp.color,
                        }}
                        className="absolute rounded-full"
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={handleTapWaxSeal}
                whileHover={{ scale: 1.07, rotate: -4 }}
                whileTap={{ scale: 0.9, rotate: -10 }}
                aria-label="Chạm dấu sáp kỷ niệm để gửi lời chào"
                className="group relative flex h-[64px] w-[64px] -rotate-6 cursor-pointer items-center justify-center rounded-full shadow-[0_12px_24px_-8px_rgba(140,59,58,0.6),inset_0_2px_4px_rgba(255,255,255,0.28),inset_0_-3px_6px_rgba(45,12,12,0.45)] transition-shadow hover:shadow-[0_16px_28px_-8px_rgba(140,59,58,0.72)] focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                style={{
                  background:
                    'radial-gradient(circle at 32% 28%, #B25251 0%, #8C3B3A 56%, #682524 100%)',
                }}
              >
                {/* Embossed inner wax lip */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] rounded-full border border-champagne-soft/45 shadow-[inset_0_1px_3px_rgba(45,12,12,0.35)]"
                />
                <span className="relative flex flex-col items-center leading-none text-champagne-soft">
                  <span className="font-serif text-[13px] font-medium tracking-[0.12em]">
                    {monogram}
                  </span>
                  <span className="mt-0.5 font-geo text-[7.5px] font-medium tracking-[0.2em] text-champagne-soft/80">
                    ’26
                  </span>
                </span>
              </motion.button>
            </div>
          </div>

          {/* Interactive subtle caption directly below the wax seal */}
          <div className="mt-4 flex min-h-[22px] items-center justify-center">
            <AnimatePresence mode="wait">
              {sealPressed ? (
                <motion.p
                  key="seal-thanks"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.35, ease: EASE_CINEMA }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent-wine/20 bg-alabaster px-3 py-0.5 font-serif text-[12px] font-light italic text-accent-wine"
                >
                  <Sparkles className="h-3 w-3" strokeWidth={1.7} />
                  <span>Hẹn gặp bạn vào buổi sáng tốt nghiệp thật rực rỡ nhé!</span>
                </motion.p>
              ) : (
                <motion.p
                  key="seal-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-geo text-[8.5px] font-medium tracking-[0.22em] text-muted/65 uppercase"
                >
                  Chạm dấu sáp đỏ để mở lời nhắn nhỏ
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Airy Bright Editorial Thank-You Letter & Signature Block */}
        <div className="relative mx-auto mt-6 max-w-[320px]">
          <motion.p
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: EASE_CINEMA }}
            className="font-script text-[62px] leading-[0.86] text-champagne"
          >
            {config.closingScriptWord}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, delay: 0.12, ease: EASE_CINEMA }}
            className="mx-auto mt-3.5 max-w-[300px] text-[13.5px] leading-[1.85] font-light text-balance text-muted"
          >
            {config.closingMessage}
          </motion.p>

          {/* Ornamental Hairline Divider with Wine-Red Diamond */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0.6 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.18, ease: EASE_CINEMA }}
            className="my-5 flex items-center justify-center gap-3"
          >
            <span className="h-[1px] w-11 bg-champagne/45" />
            <span className="h-1.5 w-1.5 rotate-45 bg-accent-wine/75" />
            <span className="h-[1px] w-11 bg-champagne/45" />
          </motion.div>

          {/* Signature Lockup + CineLove Vertical-Pipe Date Strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, delay: 0.24, ease: EASE_CINEMA }}
          >
            <p className="font-serif text-[26px] leading-snug font-light italic tracking-[0.01em] text-ink">
              {config.graduateName}
            </p>
            <div className="mt-2 flex items-center justify-center gap-2.5 font-geo text-[9.5px] font-medium tracking-[0.22em] text-champagne uppercase tabular-nums">
              <span>{config.dateDots}</span>
              <span aria-hidden="true" className="h-3 w-[1px] bg-champagne/45" />
              <span>TRÂN TRỌNG</span>
            </div>
          </motion.div>

          {/* Minimal Editorial Back-to-Top Control */}
          <motion.button
            type="button"
            onClick={handleScrollTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="mt-7 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/10 bg-alabaster/90 px-4 py-1.5 font-geo text-[9px] font-medium tracking-[0.2em] text-muted uppercase transition-colors hover:border-champagne hover:text-ink"
          >
            <ArrowUp className="h-3 w-3 text-champagne" strokeWidth={1.8} />
            <span>Lên đầu thiệp</span>
          </motion.button>
        </div>
      </footer>
    </div>
  )
}
