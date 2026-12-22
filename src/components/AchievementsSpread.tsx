import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Award } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Editorial Magazine "4-Year Honor Roll & Achievements" spread paired with a
 * transparent background-removed graduate cutout portrait that pops gracefully
 * over the frame hairline with scroll-linked parallax depth.
 */
export function AchievementsSpread() {
  const { config } = useInvitationConfig()
  const sectionRef = useRef<HTMLElement | null>(null)
  const [activeIdx, setActiveIdx] = useState<number>(0)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  // Counter-parallax: subtle watermark drifts while cutout portrait breathes upward anchored cleanly at bottom edge
  const watermarkY = useTransform(scrollYProgress, [0, 1], [-14, 18])
  const cutoutScale = useTransform(scrollYProgress, [0, 1], [0.96, 1.03])

  const primaryItems = config.achievements.slice(0, 4)
  const extraItems = config.achievements.slice(4)

  return (
    <section
      ref={sectionRef}
      aria-label="Thành tích và dấu ấn 4 năm đại học"
      className="relative overflow-hidden bg-alabaster px-5 pt-14 pb-16 text-left"
    >
      {/* Subtle oversized editorial watermark drifting gently behind the spread */}
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute top-6 -right-3 font-serif text-[88px] leading-none font-light tracking-[-0.04em] text-ink/[0.04] select-none"
      >
        2022–26
      </motion.span>

      {/* Editorial Asymmetric Header */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative z-10 max-w-[260px]"
      >
        <p className="inline-flex items-center gap-1.5 font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
          <Award className="h-3 w-3" strokeWidth={1.7} />
          <span>FOUR YEARS · HONOR ROLL</span>
        </p>
        <p className="mt-1 font-script text-[44px] leading-[0.82] text-champagne">
          {config.achievementsScriptTitle}
        </p>
        <h2 className="mt-2 font-serif text-[27px] leading-[1.18] font-light text-ink">
          {config.achievementsTitle}
        </h2>
        <p className="mt-1.5 text-[12px] leading-relaxed font-light text-muted">
          {config.achievementsSubtitle}
        </p>
      </motion.header>

      {/* Signature Magazine Spread: Achievements Column + Pop-Out Transparent Cutout Portrait */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative mt-8 rounded-[14px] border border-champagne/28 bg-canvas px-4 pt-4 pb-4 shadow-[0_20px_44px_-26px_rgba(26,27,30,0.18)]"
      >
        {/* Warm diffused champagne spotlight softly behind the right-side cutout portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-0 h-[250px] w-[165px] rounded-full bg-radial from-champagne-soft/45 via-champagne-soft/14 to-transparent blur-xl"
        />

        {/* Subtle vertical magazine margin note */}
        <span
          aria-hidden="true"
          style={{ writingMode: 'vertical-rl' }}
          className="pointer-events-none absolute top-4 right-2.5 font-geo text-[8px] font-medium tracking-[0.28em] text-champagne/55 uppercase select-none"
        >
          CLASS OF 2026
        </span>

        {/* Left Column: Clean Curated Achievements Ledger (spaced cleanly beside portrait) */}
        <ul className="relative z-10 divide-y divide-ink/8 pr-[146px]">
          {primaryItems.map((item, idx) => {
            const isActive = activeIdx === idx
            return (
              <motion.li
                key={`ach-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: EASE_CINEMA,
                }}
                className="py-3 first:pt-1 last:pb-1"
              >
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="group block w-full cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-[6px] w-[6px] shrink-0 rounded-full transition-colors ${
                        isActive ? 'bg-accent-wine' : 'bg-champagne/65'
                      }`}
                    />
                    <span className="font-geo text-[8.5px] font-semibold tracking-[0.18em] text-champagne uppercase">
                      {item.year}
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-serif text-[16px] leading-snug transition-colors ${
                      isActive
                        ? 'font-normal text-ink'
                        : 'font-light text-ink/90 group-hover:text-ink'
                    }`}
                  >
                    {item.title}
                  </p>
                  {item.detail && (
                    <p className="mt-0.5 text-[11px] leading-relaxed font-light text-muted">
                      {item.detail}
                    </p>
                  )}
                </button>
              </motion.li>
            )
          })}
        </ul>

        {/* Right Side: Transparent Background-Removed Graduate Cutout Portrait grounded flush on bottom border */}
        <motion.div
          style={{ scale: cutoutScale }}
          className="pointer-events-none absolute -right-2 bottom-0 z-20 flex w-[166px] origin-bottom items-end justify-end overflow-visible select-none"
        >
          <img
            src={config.achievementsCutoutImage}
            alt={`Chân dung tân cử nhân ${config.graduateName}`}
            draggable={false}
            className="h-auto max-h-[345px] w-full rounded-br-[12px] object-contain object-bottom drop-shadow-[0_14px_22px_rgba(26,27,30,0.18)]"
          />
        </motion.div>
      </motion.div>

      {/* Overflow Achievements (if host adds 5+ items, rendered cleanly in 2 balanced columns) */}
      {extraItems.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2.5">
          {extraItems.map((item, idx) => (
            <li
              key={`ach-extra-${idx}`}
              className="rounded-[10px] border border-ink/8 bg-canvas px-3.5 py-3"
            >
              <p className="font-geo text-[8.5px] font-semibold tracking-[0.16em] text-champagne uppercase">
                {item.year}
              </p>
              <p className="mt-1 font-serif text-[15px] leading-snug text-ink">
                {item.title}
              </p>
              {item.detail && (
                <p className="mt-0.5 text-[10.5px] leading-snug font-light text-muted">
                  {item.detail}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Personal Editorial Motto Footnote */}
      {config.achievementsQuote.trim() && (
        <motion.blockquote
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
          className="mt-6 border-l-[1.5px] border-accent-wine/70 pl-3.5"
        >
          <p className="font-serif text-[14.5px] leading-relaxed font-light italic text-ink/85">
            “{config.achievementsQuote}”
          </p>
          <footer className="mt-1 font-geo text-[9.5px] font-medium tracking-[0.2em] text-muted uppercase">
            — {config.graduateName.replace(/[[\]]/g, '')}
          </footer>
        </motion.blockquote>
      )}
    </section>
  )
}
