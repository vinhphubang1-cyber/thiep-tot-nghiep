import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { INVITATION_INFO, MILESTONE_HIGHLIGHTS } from '../data/invitation'

interface EditorialIntroProps {
  guestName: string
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function EditorialIntro({ guestName }: EditorialIntroProps) {
  const spreadRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: spreadRef,
    offset: ['start end', 'end start'],
  })

  // Subtle counter-speed parallax between the two magazine spread columns
  const leftColumnY = useTransform(scrollYProgress, [0, 1], [10, -14])
  const rightColumnY = useTransform(scrollYProgress, [0, 1], [-8, 16])

  return (
    <section
      aria-label="Lời mời và hành trình tốt nghiệp"
      className="relative overflow-hidden bg-canvas px-6 pt-12 pb-20 text-center"
    >
      {/* Oversized faint editorial watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 font-serif text-[62px] leading-none font-light tracking-[0.14em] whitespace-nowrap text-ink/[0.04] uppercase select-none"
      >
        GRADUATION
      </span>

      {/* Personalized Editorial Letter Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative"
      >
        <p className="font-geo text-[10px] font-medium tracking-[0.28em] text-champagne uppercase">
          Trân trọng kính mời
        </p>

        <h2 className="mt-2 font-serif text-[32px] leading-snug font-light italic text-ink">
          {guestName}
        </h2>

        <p className="mx-auto mt-4 max-w-[330px] text-[13.5px] leading-[1.85] font-light text-balance text-muted">
          {INVITATION_INFO.introQuote}
        </p>

        {/* Clean editorial graduate lockup */}
        <div className="mt-7 flex flex-col items-center">
          <span
            aria-hidden="true"
            className="mb-4 h-[1px] w-10 bg-champagne/60"
          />
          <p className="font-serif text-[26px] leading-snug font-normal tracking-[0.01em] text-ink">
            {INVITATION_INFO.graduateName}
          </p>
          <p className="mt-1 font-geo text-[10px] font-medium tracking-[0.2em] text-muted uppercase">
            {INVITATION_INFO.degreeLine}
          </p>
          <p className="mt-1 text-[13px] font-normal text-ink/80">
            {INVITATION_INFO.university}
          </p>
        </div>
      </motion.div>

      {/* Asymmetric 2-Column Editorial Magazine Spread with subtle counter-speed scroll parallax */}
      <div
        ref={spreadRef}
        className="mt-14 grid grid-cols-2 items-start gap-3.5 text-left"
      >
        <motion.figure
          style={{ y: leftColumnY }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="space-y-2.5"
        >
          <div className="aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-alabaster">
            <img
              src={INVITATION_INFO.spreadLeftImage}
              alt="Góc thư viện giảng đường ngập nắng"
              className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
          <figcaption className="flex items-center justify-between pt-0.5 font-geo text-[9px] font-medium tracking-[0.2em] text-muted uppercase">
            <span>2022 — 2026</span>
            <span className="text-champagne">CHAPTER 04</span>
          </figcaption>
        </motion.figure>

        <motion.figure
          style={{ y: rightColumnY }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, delay: 0.12, ease: EASE_CINEMA }}
          className="mt-9 space-y-2.5"
        >
          <div className="aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-alabaster">
            <img
              src={INVITATION_INFO.spreadRightImage}
              alt="Sổ tay và ly cà phê trong những buổi học nhóm"
              className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
          <figcaption className="text-[12.5px] leading-relaxed font-light text-muted">
            Bốn năm không quá dài, nhưng đủ để nhớ cả đời.
          </figcaption>
        </motion.figure>
      </div>

      {/* Sleek 3-part Editorial Milestone Hairline Strip — straight Manrope lining numerals */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="mt-14 grid grid-cols-3 divide-x divide-ink/10 border-y border-ink/10 py-5"
      >
        {MILESTONE_HIGHLIGHTS.map((item) => (
          <div key={item.label} className="px-2 text-center">
            <p className="font-geo text-[24px] leading-none font-light tracking-[-0.02em] text-ink tabular-nums">
              {item.value}
            </p>
            <p className="mt-2 font-sans text-[11px] font-normal text-muted">
              {item.label}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  )
}
