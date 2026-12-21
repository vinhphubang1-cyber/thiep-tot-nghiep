import { motion } from 'framer-motion'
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
  return (
    <div className="bg-canvas">
      {/* Sleek Modern Guestbook Section on Soft Alabaster */}
      <section
        aria-label="Lời chúc từ bạn bè"
        className="bg-alabaster px-6 py-14 text-center"
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          GUESTBOOK · LỜI CHÚC
        </p>
        <h2 className="mt-1.5 font-serif text-[30px] font-medium text-ink">
          Đôi lời gửi gắm
        </h2>

        <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 text-left">
          {wishes.map((wish) => (
            <article
              key={wish.id}
              className="flex w-[268px] shrink-0 snap-center flex-col justify-between rounded-[8px] border border-ink/6 bg-canvas p-5 shadow-[0_8px_24px_-14px_rgba(26,27,30,0.12)]"
            >
              <p className="text-[13px] leading-[1.7] font-light text-ink/85">
                “{wish.message}”
              </p>
              <p className="mt-4 text-right font-serif text-[16px] font-medium italic text-champagne">
                — {wish.author}
              </p>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenRsvp}
          className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-obsidian px-7 py-3 font-geo text-[10.5px] font-medium tracking-[0.2em] text-white uppercase transition-opacity hover:opacity-90"
        >
          Xác nhận tham dự & Gửi lời chúc
        </button>
      </section>

      {/* Signature CineLove Full-Bleed Top-Fade Closing Sunset Portrait */}
      <footer
        aria-label="Lời cảm ơn kết thiệp"
        className="relative w-full overflow-hidden bg-canvas"
      >
        <div className="relative h-[500px] w-full overflow-hidden">
          <img
            src={INVITATION_INFO.closingImage}
            alt="Ảnh tốt nghiệp dưới ánh nắng hoàng hôn"
            className="editorial-photo h-full w-full object-cover object-center"
          />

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

          {/* Layered Closing Thank You Overlay (extra pb-24 for floating action bar clearance) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: EASE_CINEMA }}
            className="absolute inset-x-0 bottom-0 px-7 pb-24 text-center text-white"
          >
            <p className="font-script text-[62px] leading-[0.82] text-champagne-soft drop-shadow-[0_2px_16px_rgba(0,0,0,0.4)]">
              {CLOSING_SECTION.scriptWord}
            </p>
            <p className="mx-auto mt-3 max-w-[310px] text-[13px] leading-[1.75] font-light text-balance text-white/85">
              {CLOSING_SECTION.message}
            </p>
            <p className="mt-4 font-serif text-[21px] font-medium tracking-[0.06em] text-white">
              {INVITATION_INFO.graduateName}
            </p>
            <p className="mt-1 font-geo text-[9.5px] tracking-[0.26em] text-white/55 uppercase">
              {INVITATION_INFO.dateDots}
            </p>
          </motion.div>
        </div>
      </footer>
    </div>
  )
}
