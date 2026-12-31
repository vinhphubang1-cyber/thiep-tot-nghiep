import { useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Award, Sparkles } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AchievementItem } from '../lib/invitationConfig'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playQuietPress } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

interface FormattedAchievement extends AchievementItem {
  order: number
  categoryLabel: string
  detailChips: string[]
  isCityHonor: boolean
}

/** Strips any standalone leading year (e.g. "2026 · ") so achievements stay timeless */
function formatCategoryLabel(raw: string): string {
  const cleaned = raw
    .replace(/^\s*(?:19|20)\d{2}\s*(?:[·\-–—|:/]\s*)?/, '')
    .trim()
  if (!cleaned || /^(?:19|20)\d{2}$/.test(cleaned)) {
    return 'DẤU ẤN TIÊU BIỂU'
  }
  return cleaned
}

/** Splits multi-item detail strings (separated by · or ;) into clean visual chips */
function parseDetailChips(detail: string): string[] {
  const trimmed = detail.trim()
  if (!trimmed) return []
  const parts = trimmed
    .split(/\s*[·;]\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.length >= 2 ? parts : []
}

/** Minimalist golden laurel branch SVG flanking the centerpiece graduation honor */
function LaurelBranch({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 44"
      fill="none"
      aria-hidden="true"
      className={`h-8 w-5 shrink-0 text-champagne-soft/85 ${
        mirrored ? '-scale-x-100' : ''
      }`}
    >
      <path
        d="M20 40C11.5 34.5 7 25.5 8 14.5C8.5 9.5 10.5 5.5 13.5 3"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M12.5 6.5C8.5 6.2 6.5 3.8 7 1.5C10.2 1.8 12.2 3.8 12.5 6.5Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M9.6 13.5C5.4 13.2 3.2 10.8 3.6 8.2C7.2 8.4 9.2 10.6 9.6 13.5Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M10.4 14.6C13.6 12.4 15.6 12.6 17.2 14.4C14.8 16.5 12.4 16.6 10.4 14.6Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M9.5 21.8C5.1 21.7 2.8 19.3 3.2 16.6C6.9 16.8 9.1 18.9 9.5 21.8Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M10.7 22.8C14.1 20.8 16.3 21.2 17.8 23.2C15.2 25.1 12.8 25 10.7 22.8Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M12.1 29.8C7.7 30.2 5.2 28.2 5.2 25.5C8.9 25.2 11.4 27 12.1 29.8Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      <path
        d="M13.5 30.5C16.9 28.9 19.2 29.5 20.4 31.6C17.6 33.2 15.2 32.8 13.5 30.5Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <path
        d="M16.5 36.4C12.3 37.3 9.7 35.8 9.4 33.2C13 32.4 15.5 33.8 16.5 36.4Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  )
}

/**
 * Modern Editorial Magazine Honor Roll Spread (CineLove Aesthetic):
 * - Act 1: Studio cutout portrait framed in a champagne architectural arch niche,
 *   grounded on an obsidian laurel pedestal crowning the #01 degree honor.
 * - Act 2: Champagne-trimmed featured scholarship plaque (#02) with crisp partner medallions.
 * - Act 3: Museum-catalog interactive honor ledger (#03–#07) with smart pill chips,
 *   HUB wine prestige accents, and zero year clutter.
 */
export function AchievementsSpread() {
  const { config } = useInvitationConfig()
  const sectionRef = useRef<HTMLElement | null>(null)
  const [activeOrder, setActiveOrder] = useState<number | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const watermarkY = useTransform(scrollYProgress, [0, 1], [-10, 14])
  const cutoutScale = useTransform(scrollYProgress, [0, 1], [0.97, 1.03])

  const items = useMemo<FormattedAchievement[]>(
    () =>
      config.achievements.map((item, idx) => {
        const categoryLabel = formatCategoryLabel(item.year)
        const isCityHonor =
          /thành phố/i.test(categoryLabel) || /thành phố/i.test(item.detail)
        return {
          ...item,
          order: idx + 1,
          categoryLabel,
          detailChips: parseDetailChips(item.detail),
          isCityHonor,
        }
      }),
    [config.achievements],
  )

  const heroHonor = items[0]
  const featuredHonor = items[1]
  const ledgerHonors = items.slice(2)
  const totalCount = items.length

  const handleToggleRow = (order: number) => {
    playQuietPress()
    setActiveOrder((prev) => (prev === order ? null : order))
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Thành tích và dấu ấn nổi bật"
      className="relative overflow-hidden bg-alabaster px-5 pt-14 pb-14 text-center"
    >
      {/* Editorial Section Masthead */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="relative z-10"
      >
        <p className="inline-flex items-center gap-1.5 font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
          <Award className="h-3 w-3" strokeWidth={1.7} />
          <span>HONOR ROLL · HALL OF PRIDE</span>
        </p>
        <p className="mt-1 font-script text-[44px] leading-[0.82] text-champagne">
          {config.achievementsScriptTitle}
        </p>
        <h2 className="mt-2 font-serif text-[27px] leading-[1.18] font-light text-ink">
          {config.achievementsTitle}
        </h2>
        <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed font-light text-muted">
          {config.achievementsSubtitle}
        </p>
      </motion.header>

      {/* ACT 1: Studio Magazine Cover Card + Obsidian Laurel Pedestal (#01) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mx-auto mt-6 overflow-hidden rounded-[18px] border border-champagne/30 bg-canvas shadow-[0_24px_52px_-28px_rgba(26,27,30,0.22)]"
      >
        {/* Upper Bright Studio Portrait Stage */}
        <div className="relative h-[288px] w-full overflow-hidden bg-gradient-to-b from-canvas via-canvas to-alabaster/65">
          {/* Subtle Top Editorial Folio Marks (Zero Years) */}
          <div className="pointer-events-none absolute inset-x-4 top-3.5 z-20 flex items-center justify-between font-geo text-[8.5px] font-medium tracking-[0.22em] uppercase">
            <span className="inline-flex items-center gap-1.5 text-champagne">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-wine" />
              <span className="tabular-nums">
                {String(totalCount).padStart(2, '0')} DẤU ẤN
              </span>
            </span>
            <span className="text-muted/70">HONORS ARCHIVE</span>
          </div>

          {/* Architectural Serif Watermark Drifting Softly Behind Portrait */}
          <motion.div
            aria-hidden="true"
            style={{ y: watermarkY }}
            className="pointer-events-none absolute inset-x-0 top-11 flex flex-col items-center select-none"
          >
            <span className="font-serif text-[72px] leading-[0.88] font-light tracking-[0.06em] text-ink/[0.042] uppercase">
              HONORS
            </span>
            <span className="mt-1 font-geo text-[9px] font-medium tracking-[0.44em] text-champagne/38 uppercase">
              GRADUATION EDITION
            </span>
          </motion.div>

          {/* Delicate Architectural Arch Niche Framing Behind Cutout Portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[252px] w-[224px] -translate-x-1/2 rounded-t-full border border-b-0 border-champagne/26 bg-gradient-to-b from-champagne-soft/16 via-transparent to-transparent"
          />

          {/* Warm Diffused Champagne Studio Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[240px] w-[220px] -translate-x-1/2 rounded-full bg-radial from-champagne-soft/55 via-champagne-soft/16 to-transparent blur-2xl"
          />

          {/* Centered Transparent Cutout Portrait Anchored Cleanly on Pedestal */}
          <motion.div
            style={{ scale: cutoutScale }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex origin-bottom justify-center select-none"
          >
            <img
              src={getDisplayImageSrc(config.achievementsCutoutImage)}
              alt={`Chân dung tân cử nhân ${config.graduateName}`}
              draggable={false}
              loading="lazy"
              decoding="async"
              className="h-[268px] w-auto max-w-[224px] object-contain object-bottom drop-shadow-[0_18px_28px_rgba(26,27,30,0.18)]"
            />
          </motion.div>
        </div>

        {/* Obsidian Velvet Honor Pedestal Crowning #01 Achievement */}
        {heroHonor && (
          <div className="cta-sheen relative border-t border-champagne/38 bg-obsidian px-4 py-4.5 text-center">
            <p className="font-geo text-[8.5px] font-semibold tracking-[0.26em] text-champagne-soft/85 uppercase">
              01 · {heroHonor.categoryLabel}
            </p>
            <div className="mt-2 flex items-center justify-center gap-2.5">
              <LaurelBranch />
              <h3 className="font-serif text-[23px] leading-tight font-light tracking-[0.01em] text-white">
                {heroHonor.title}
              </h3>
              <LaurelBranch mirrored />
            </div>
            {heroHonor.detail.trim() && (
              <p className="mt-1.5 text-[11.5px] font-light text-white/70">
                {heroHonor.detail}
              </p>
            )}
          </div>
        )}
      </motion.div>

      {/* ACT 2: Featured Champagne-Trimmed Spotlight Card (#02 — Scholarships) */}
      {featuredHonor && (
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: EASE_CINEMA }}
          className="relative mt-3.5 overflow-hidden rounded-[16px] border border-champagne/40 bg-canvas px-4.5 py-4 text-left shadow-[0_14px_34px_-24px_rgba(26,27,30,0.2)]"
        >
          {/* Left vertical champagne ribbon accent */}
          <span
            aria-hidden="true"
            className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-champagne via-champagne/75 to-champagne-soft/30"
          />

          {/* Decorative folio watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-4 font-serif text-[42px] leading-none font-light italic text-champagne/18 tabular-nums select-none"
          >
            02
          </span>

          <div className="relative pr-10">
            <p className="inline-flex items-center gap-1.5 font-geo text-[8.5px] font-semibold tracking-[0.2em] text-champagne uppercase">
              <Sparkles className="h-3 w-3" strokeWidth={1.7} />
              <span>{featuredHonor.categoryLabel}</span>
            </p>
            <h3 className="mt-1 font-serif text-[19.5px] leading-snug font-normal text-ink">
              {featuredHonor.title}
            </h3>
          </div>

          {featuredHonor.detailChips.length > 0 ? (
            <div className="relative mt-3 flex flex-wrap gap-1.5">
              {featuredHonor.detailChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-champagne/42 bg-alabaster px-2.5 py-1 font-geo text-[10.5px] font-medium text-ink/90 shadow-[0_2px_8px_-6px_rgba(26,27,30,0.18)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-champagne"
                  />
                  <span>{chip}</span>
                </span>
              ))}
            </div>
          ) : (
            featuredHonor.detail.trim() && (
              <p className="mt-1.5 text-[12px] leading-relaxed font-light text-muted">
                {featuredHonor.detail}
              </p>
            )
          )}
        </motion.article>
      )}

      {/* ACT 3: Museum-Catalog Editorial Honor Ledger (#03–#07) */}
      {ledgerHonors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
          className="mt-3.5 overflow-hidden rounded-[16px] border border-ink/8 bg-canvas text-left shadow-[0_14px_34px_-24px_rgba(26,27,30,0.16)]"
        >
          {/* Subtle Exhibition Index Header */}
          <div className="flex items-center justify-between border-b border-ink/8 bg-alabaster/55 px-4.5 py-2.5">
            <span className="font-geo text-[8.5px] font-semibold tracking-[0.22em] text-muted uppercase">
              Vinh danh & Hành trình cống hiến
            </span>
            <span className="font-serif text-[12px] italic text-champagne tabular-nums">
              03 — {String(totalCount).padStart(2, '0')}
            </span>
          </div>

          <ul className="divide-y divide-ink/8">
            {ledgerHonors.map((item, idx) => {
              const isActive = activeOrder === item.order
              return (
                <motion.li
                  key={`honor-row-${item.order}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.05,
                    ease: EASE_CINEMA,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleRow(item.order)}
                    aria-pressed={isActive}
                    className={`group relative flex w-full cursor-pointer items-start gap-3 px-4.5 py-3.5 text-left transition-colors duration-200 focus:outline-none ${
                      isActive
                        ? 'bg-alabaster/85'
                        : 'bg-canvas hover:bg-alabaster/45'
                    }`}
                  >
                    {/* Animated Left Accent Bar When Spotlighted */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-2.5 left-0 w-[2.5px] rounded-r-full transition-all duration-300 ${
                        isActive
                          ? 'bg-accent-wine opacity-100'
                          : 'bg-champagne opacity-0 group-hover:opacity-60'
                      }`}
                    />

                    {/* Editorial Folio Number */}
                    <span
                      className={`mt-0.5 w-6 shrink-0 font-serif text-[18px] leading-none font-light italic tabular-nums transition-colors ${
                        isActive || item.isCityHonor
                          ? 'text-accent-wine'
                          : 'text-champagne'
                      }`}
                    >
                      {String(item.order).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      {/* Category Micro-Eyebrow (Zero Years) */}
                      <div className="flex items-center gap-1.5">
                        {item.isCityHonor && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-wine"
                          />
                        )}
                        <span
                          className={`font-geo text-[8.5px] font-semibold tracking-[0.18em] uppercase ${
                            item.isCityHonor
                              ? 'text-accent-wine/90'
                              : 'text-champagne'
                          }`}
                        >
                          {item.categoryLabel}
                        </span>
                      </div>

                      {/* Official Honor Title */}
                      <p className="mt-1 font-serif text-[16px] leading-[1.36] font-normal text-ink">
                        {item.title}
                      </p>

                      {/* Multi-Org / Multi-Campaign Chips OR Concise Organization Line */}
                      {item.detailChips.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.detailChips.map((chip) => (
                            <span
                              key={chip}
                              className="inline-flex items-center rounded-full border border-ink/10 bg-alabaster px-2.5 py-0.5 text-[10.5px] font-normal text-ink/82"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      ) : (
                        item.detail.trim() && (
                          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] leading-relaxed font-light text-muted">
                            <span
                              aria-hidden="true"
                              className="inline-block h-px w-3 shrink-0 bg-champagne/75"
                            />
                            <span>{item.detail}</span>
                          </p>
                        )
                      )}
                    </div>
                  </button>
                </motion.li>
              )
            })}
          </ul>
        </motion.div>
      )}

      {/* Editorial Motto Footnote */}
      {config.achievementsQuote.trim() && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: EASE_CINEMA }}
          className="mx-auto mt-5 max-w-[330px] font-serif text-[14px] leading-relaxed font-light italic text-ink/80"
        >
          “{config.achievementsQuote}”
        </motion.p>
      )}
    </section>
  )
}
