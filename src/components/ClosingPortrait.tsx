import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  COMMUNITY_REACTIONS,
  type GuestbookWish,
} from '../data/invitation'
import {
  fetchReactionCountsFromDb,
  incrementReactionInDb,
} from '../lib/rsvpApi'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playQuietPress } from '../utils/soundEffects'

interface ClosingPortraitProps {
  wishes: GuestbookWish[]
  onOpenRsvp: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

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

  // Gentle cinema drift kept subtle so the upper HUB sign & head never sink into the bottom text
  const portraitY = useTransform(footerProgress, [0, 1], [-12, 6])
  const portraitScale = useTransform(footerProgress, [0, 1], [1.05, 1.0])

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

      {/* Mature Full-Bleed 2:3 Cinema Closing Portrait — continuous to bottom edge with zero text-over-signage collision */}
      <footer
        ref={footerRef}
        aria-label="Lời cảm ơn kết thiệp"
        className="relative w-full overflow-hidden bg-alabaster"
      >
        <div className="relative aspect-[2/3] min-h-[610px] w-full overflow-hidden">
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="h-full w-full will-change-transform"
          >
            <img
              src={getDisplayImageSrc(config.closingImage)}
              alt="Khoảnh khắc hướng về mái trường HUB khép lại bốn năm đại học"
              loading="lazy"
              decoding="async"
              className="editorial-photo animate-ken-burns h-full w-full object-cover object-top"
            />
          </motion.div>

          {/* Subtle airy top dissolve from #F8F6F3 alabaster into sunlit sky above HUB crest */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-alabaster via-alabaster/50 to-transparent"
          />

          {/* Silky multi-stop cinema vignette strictly over the lower blazer half (zero hard seam or black slab) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%]"
            style={{
              background:
                'linear-gradient(to top, rgba(14,15,18,0.94) 0%, rgba(14,15,18,0.72) 42%, rgba(14,15,18,0.26) 74%, rgba(14,15,18,0) 100%)',
            }}
          />

          {/* Mature Closing Typography anchored cleanly in the lower dark blazer zone below HUB & head */}
          <div className="absolute inset-x-0 bottom-0 px-7 pb-[84px] text-center text-white">
            <motion.p
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: EASE_CINEMA }}
              className="font-script text-[56px] leading-[0.84] text-champagne-soft drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]"
            >
              {config.closingScriptWord}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.12, ease: EASE_CINEMA }}
              className="mx-auto mt-2.5 max-w-[300px] text-[12.5px] leading-[1.7] font-light text-balance text-white/88 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
            >
              {config.closingMessage}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.24, ease: EASE_CINEMA }}
            >
              <p className="mt-3.5 font-serif text-[21px] font-light tracking-[0.03em] text-white">
                {config.graduateName}
              </p>
              <p className="mt-1 font-geo text-[9.5px] tracking-[0.26em] text-white/60 uppercase tabular-nums">
                {config.dateDots}
              </p>
            </motion.div>
          </div>
        </div>
      </footer>
    </div>
  )
}
