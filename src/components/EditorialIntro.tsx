import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { getDisplayImageSrc } from '../utils/responsiveImage'

interface EditorialIntroProps {
  guestName: string
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function EditorialIntro({ guestName }: EditorialIntroProps) {
  const { config } = useInvitationConfig()
  const sectionRef = useRef<HTMLElement | null>(null)
  const spreadRef = useRef<HTMLDivElement | null>(null)

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(sectionProgress, [0, 1], [-28, 28])

  const { scrollYProgress: spreadProgress } = useScroll({
    target: spreadRef,
    offset: ['start end', 'end start'],
  })

  // Distinct counter-speed magazine parallax between left & right columns
  const leftColumnY = useTransform(spreadProgress, [0, 1], [28, -32])
  const rightColumnY = useTransform(spreadProgress, [0, 1], [-18, 36])

  return (
    <section
      ref={sectionRef}
      aria-label="Lời mời và hành trình tốt nghiệp"
      className="relative overflow-hidden bg-canvas px-6 pt-12 pb-14 text-center"
    >
      {/* Oversized faint editorial watermark drifting horizontally with scroll */}
      <motion.span
        aria-hidden="true"
        style={{ x: watermarkX }}
        className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 font-serif text-[62px] leading-none font-light tracking-[0.14em] whitespace-nowrap text-ink/[0.045] uppercase select-none will-change-transform"
      >
        GRADUATION
      </motion.span>

      {/* Personalized Editorial Letter Header with Staggered Reveal */}
      <div className="relative">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: EASE_CINEMA }}
          className="font-geo text-[10px] font-medium tracking-[0.28em] text-champagne uppercase"
        >
          Trân trọng kính mời
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.08, ease: EASE_CINEMA }}
          className="mt-2 font-serif text-[32px] leading-snug font-light italic text-ink"
        >
          {guestName}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.16, ease: EASE_CINEMA }}
          className="mx-auto mt-4 max-w-[330px] text-[13.5px] leading-[1.85] font-light text-balance text-muted"
        >
          {config.introQuote}
        </motion.p>

        {/* Clean editorial graduate lockup */}
        <div className="mt-7 flex flex-col items-center">
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE_CINEMA }}
            className="mb-4 h-[1px] w-12 origin-center bg-champagne/65"
          />
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.85, delay: 0.18, ease: EASE_CINEMA }}
          >
            <p className="font-serif text-[26px] leading-snug font-normal tracking-[0.01em] text-ink">
              {config.graduateName}
            </p>
            <p className="mt-1 font-geo text-[10px] font-medium tracking-[0.2em] text-muted uppercase">
              {config.degreeLine}
            </p>
            <p className="mt-1 text-[13px] font-normal text-ink/80">
              {config.university}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Asymmetric 2-Column Editorial Magazine Spread with Shutter Reveal + Counter Parallax */}
      <div
        ref={spreadRef}
        className="mt-14 grid grid-cols-2 items-start gap-3.5 text-left"
      >
        <motion.figure
          style={{ y: leftColumnY }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="space-y-2.5 will-change-transform"
        >
          <motion.div
            initial={{ clipPath: 'inset(14% 0% 0% 0% round 6px)' }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 6px)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.0, ease: EASE_CINEMA }}
            className="aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-alabaster"
          >
            <motion.img
              src={getDisplayImageSrc(config.spreadLeftImage)}
              alt="Tân cử nhân cầm bằng tốt nghiệp bên cột biểu tượng HUB Thủ Đức"
              loading="lazy"
              decoding="async"
              initial={{ scale: 1.14 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.15, ease: EASE_CINEMA }}
              className="editorial-photo h-full w-full object-cover object-[50%_68%] transition-transform duration-700 hover:scale-[1.04]"
            />
          </motion.div>
          <figcaption className="flex items-center justify-between pt-0.5 font-geo text-[9px] font-medium tracking-[0.2em] text-muted uppercase">
            <span>{config.spreadBadgeLeft}</span>
            <span className="text-champagne">{config.spreadBadgeRight}</span>
          </figcaption>
        </motion.figure>

        <motion.figure
          style={{ y: rightColumnY }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, delay: 0.14, ease: EASE_CINEMA }}
          className="mt-9 space-y-2.5 will-change-transform"
        >
          <motion.div
            initial={{ clipPath: 'inset(14% 0% 0% 0% round 6px)' }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 6px)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.0, delay: 0.12, ease: EASE_CINEMA }}
            className="aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-alabaster"
          >
            <motion.img
              src={getDisplayImageSrc(config.spreadRightImage)}
              alt="Khoảnh khắc giơ cao bó hoa cười rạng rỡ trong hội trường lễ tốt nghiệp"
              loading="lazy"
              decoding="async"
              initial={{ scale: 1.14 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.15, delay: 0.12, ease: EASE_CINEMA }}
              className="editorial-photo h-full w-full object-cover object-[50%_78%] transition-transform duration-700 hover:scale-[1.04]"
            />
          </motion.div>
          <figcaption className="text-[12.5px] leading-relaxed font-light text-muted">
            {config.spreadCaptionRight}
          </figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
