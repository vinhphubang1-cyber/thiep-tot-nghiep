import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  CLOSING_SECTION,
  INVITATION_INFO,
  type GuestbookWish,
} from '../data/invitation'

interface ClosingPortraitProps {
  wishes: GuestbookWish[]
  onOpenRsvp: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function ClosingPortrait({ wishes, onOpenRsvp }: ClosingPortraitProps) {
  const footerRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })

  // Cinema depth parallax + slow settling zoom on the closing sunset portrait
  const portraitY = useTransform(footerProgress, [0, 1], [-30, 14])
  const portraitScale = useTransform(footerProgress, [0, 1], [1.14, 1.02])

  return (
    <div className="bg-canvas">
      {/* Sleek Modern Guestbook Section on Soft Alabaster */}
      <section
        aria-label="Lời chúc từ bạn bè"
        className="bg-alabaster px-6 py-14 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
        >
          <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
            GUESTBOOK · LỜI CHÚC
          </p>
          <h2 className="mt-1.5 font-serif text-[28px] font-light text-ink">
            Đôi lời gửi gắm
          </h2>
        </motion.div>

        <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 text-left">
          {wishes.map((wish, idx) => (
            <motion.article
              key={wish.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.72,
                delay: Math.min(idx * 0.1, 0.35),
                ease: EASE_CINEMA,
              }}
              whileHover={{ y: -3 }}
              className="flex w-[268px] shrink-0 snap-center flex-col justify-between rounded-[8px] border border-ink/6 bg-canvas p-5 shadow-[0_10px_26px_-14px_rgba(26,27,30,0.14)] transition-shadow hover:shadow-[0_16px_30px_-14px_rgba(26,27,30,0.2)]"
            >
              <p className="text-[13px] leading-[1.7] font-light text-ink/85">
                “{wish.message}”
              </p>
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
          Xác nhận tham dự & Gửi lời chúc
        </motion.button>
      </section>

      {/* Signature CineLove Full-Bleed Top-Fade Closing Sunset Portrait with Parallax */}
      <footer
        ref={footerRef}
        aria-label="Lời cảm ơn kết thiệp"
        className="relative w-full overflow-hidden bg-canvas"
      >
        <div className="relative h-[500px] w-full overflow-hidden">
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="h-full w-full will-change-transform"
          >
            <img
              src={INVITATION_INFO.closingImage}
              alt="Ảnh tốt nghiệp dưới ánh nắng hoàng hôn"
              className="editorial-photo animate-ken-burns h-full w-full object-cover object-center"
            />
          </motion.div>

          {/* Smooth top fade dissolving seamlessly from #F8F6F3 alabaster into sunset sky */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-alabaster via-alabaster/65 to-transparent"
          />

          {/* Soft dark bottom veil so crisp white typography shines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#111215]/90 via-[#111215]/45 to-transparent"
          />

          {/* Layered Closing Thank You Overlay with Staggered Poetic Reveal */}
          <div className="absolute inset-x-0 bottom-0 px-7 pb-32 text-center text-white">
            <motion.p
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.95, ease: EASE_CINEMA }}
              className="font-script text-[62px] leading-[0.82] text-champagne-soft drop-shadow-[0_2px_16px_rgba(0,0,0,0.4)]"
            >
              {CLOSING_SECTION.scriptWord}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.85, delay: 0.14, ease: EASE_CINEMA }}
              className="mx-auto mt-3 max-w-[310px] text-[13px] leading-[1.75] font-light text-balance text-white/85"
            >
              {CLOSING_SECTION.message}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.85, delay: 0.26, ease: EASE_CINEMA }}
            >
              <p className="mt-4 font-serif text-[21px] font-light tracking-[0.03em] text-white">
                {INVITATION_INFO.graduateName}
              </p>
              <p className="mt-1 font-geo text-[9.5px] tracking-[0.26em] text-white/55 uppercase">
                {INVITATION_INFO.dateDots}
              </p>
            </motion.div>
          </div>
        </div>
      </footer>
    </div>
  )
}
