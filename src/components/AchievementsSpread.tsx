import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { Award, ChevronDown, ChevronUp } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AchievementItem } from '../lib/invitationConfig'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

interface IndexedAchievement extends AchievementItem {
  order: number
  extractedYear: string
}

function extractYearTag(rawYear: string): string {
  const match = rawYear.match(/\b(20\d{2})\b/)
  return match ? match[1] : 'Khác'
}

/**
 * Editorial Magazine "4-Year Honor Roll & Achievements" spread designed for rich 10-20+
 * milestone portfolios:
 * - Compact Year Filter Pills (Tiêu biểu / 2026 / 2025 / 2024 / 2023 / 2022)
 * - Asymmetric Hero Card pairing up to 4 highlighted achievements beside the transparent
 *   background-removed graduate cutout portrait (always balanced, never cramped)
 * - Smooth expandable full numbered Editorial Ledger (01 — 15) right beneath so guests can
 *   explore every single achievement cleanly without creating a wall of text.
 */
export function AchievementsSpread() {
  const { config } = useInvitationConfig()
  const sectionRef = useRef<HTMLElement | null>(null)
  const [selectedTab, setSelectedTab] = useState<string>('ALL')
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeOrder, setActiveOrder] = useState<number>(1)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const watermarkY = useTransform(scrollYProgress, [0, 1], [-14, 18])
  const cutoutScale = useTransform(scrollYProgress, [0, 1], [0.96, 1.03])

  const indexedItems = useMemo<IndexedAchievement[]>(
    () =>
      config.achievements.map((item, idx) => ({
        ...item,
        order: idx + 1,
        extractedYear: extractYearTag(item.year),
      })),
    [config.achievements],
  )

  const yearTabs = useMemo(() => {
    const seen = new Set<string>()
    const years: string[] = []
    indexedItems.forEach((item) => {
      if (item.extractedYear !== 'Khác' && !seen.has(item.extractedYear)) {
        seen.add(item.extractedYear)
        years.push(item.extractedYear)
      }
    })
    return years
  }, [indexedItems])

  const activeTabValid =
    selectedTab === 'ALL' || yearTabs.includes(selectedTab) ? selectedTab : 'ALL'

  const filteredItems = useMemo(() => {
    if (activeTabValid === 'ALL') return indexedItems
    return indexedItems.filter((item) => item.extractedYear === activeTabValid)
  }, [indexedItems, activeTabValid])

  // Top 4 items of the active filter sit gracefully beside the tall cutout portrait
  const portraitItems = filteredItems.slice(0, 4)
  const remainingItems = filteredItems.slice(4)

  const totalCount = indexedItems.length
  const totalLabel = String(totalCount).padStart(2, '0')

  return (
    <section
      ref={sectionRef}
      aria-label="Thành tích và dấu ấn 4 năm đại học"
      className="relative overflow-hidden bg-alabaster px-5 pt-14 pb-16 text-left"
    >
      {/* Oversized subtle magazine watermark */}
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
        className="relative z-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
            <Award className="h-3 w-3" strokeWidth={1.7} />
            <span>FOUR YEARS · HONOR ROLL</span>
          </p>
          <span className="rounded-full border border-champagne/35 bg-canvas px-2.5 py-0.5 font-geo text-[9.5px] font-medium tracking-[0.14em] text-ink/80 uppercase tabular-nums">
            {totalCount} dấu ấn
          </span>
        </div>

        <p className="mt-1.5 font-script text-[44px] leading-[0.82] text-champagne">
          {config.achievementsScriptTitle}
        </p>
        <h2 className="mt-2 font-serif text-[27px] leading-[1.18] font-light text-ink">
          {config.achievementsTitle}
        </h2>
        <p className="mt-1.5 max-w-[290px] text-[12px] leading-relaxed font-light text-muted">
          {config.achievementsSubtitle}
        </p>
      </motion.header>

      {/* Editorial Year Filter Pills (makes 15+ achievements effortless & fun to browse!) */}
      {yearTabs.length > 1 && (
        <div
          role="tablist"
          aria-label="Lọc thành tích theo năm"
          className="no-scrollbar relative z-10 mt-5 flex gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTabValid === 'ALL'}
            onClick={() => setSelectedTab('ALL')}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 font-geo text-[10.5px] font-medium tracking-[0.06em] transition-colors tabular-nums ${
              activeTabValid === 'ALL'
                ? 'bg-obsidian text-champagne-soft shadow-sm'
                : 'border border-ink/12 bg-canvas text-muted hover:border-champagne hover:text-ink'
            }`}
          >
            Tất cả ({totalCount})
          </button>

          {yearTabs.map((yr) => {
            const countInYear = indexedItems.filter(
              (item) => item.extractedYear === yr,
            ).length
            const active = activeTabValid === yr
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTab(yr)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 font-geo text-[10.5px] font-medium tracking-[0.06em] transition-colors tabular-nums ${
                  active
                    ? 'bg-obsidian text-champagne-soft shadow-sm'
                    : 'border border-ink/12 bg-canvas text-muted hover:border-champagne hover:text-ink'
                }`}
              >
                {yr} · {countInYear}
              </button>
            )
          })}
        </div>
      )}

      {/* Signature Magazine Spread: Highlighted Ledger beside Pop-Out Transparent Cutout Portrait */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="relative mt-5 min-h-[322px] rounded-[14px] border border-champagne/28 bg-canvas px-4 pt-4 pb-4 shadow-[0_20px_44px_-26px_rgba(26,27,30,0.18)]"
      >
        {/* Soft champagne spotlight behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-0 h-[250px] w-[165px] rounded-full bg-radial from-champagne-soft/45 via-champagne-soft/14 to-transparent blur-xl"
        />

        {/* Subtle vertical editorial label */}
        <span
          aria-hidden="true"
          style={{ writingMode: 'vertical-rl' }}
          className="pointer-events-none absolute top-4 right-2.5 font-geo text-[8px] font-medium tracking-[0.28em] text-champagne/55 uppercase select-none"
        >
          CLASS OF 2026
        </span>

        {/* Left Column: Up to 4 milestones paired right beside the cutout portrait */}
        <AnimatePresence mode="wait">
          <motion.ul
            key={activeTabValid}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: EASE_CINEMA }}
            className="relative z-10 divide-y divide-ink/8 pr-[146px]"
          >
            {portraitItems.map((item) => {
              const isActive = activeOrder === item.order
              return (
                <li key={`ach-main-${item.order}`} className="py-2.5 first:pt-0.5 last:pb-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveOrder(item.order)}
                    className="group block w-full cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-serif text-[12px] italic tabular-nums ${
                          isActive ? 'text-accent-wine' : 'text-champagne'
                        }`}
                      >
                        {String(item.order).padStart(2, '0')}
                      </span>
                      <span className="font-geo text-[8.5px] font-semibold tracking-[0.15em] text-champagne uppercase">
                        {item.year}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 font-serif text-[15.5px] leading-snug transition-colors ${
                        isActive
                          ? 'font-normal text-ink'
                          : 'font-light text-ink/90 group-hover:text-ink'
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.detail && (
                      <p className="mt-0.5 text-[10.5px] leading-relaxed font-light text-muted">
                        {item.detail}
                      </p>
                    )}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        </AnimatePresence>

        {/* Right Side: Transparent Cutout Portrait grounded cleanly at bottom border */}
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

      {/* Remaining Achievements (05 — 15+): Sleek Collapsible Numbered Magazine Index */}
      {remainingItems.length > 0 && (
        <div className="mt-3.5">
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.38, ease: EASE_CINEMA }}
                className="overflow-hidden"
              >
                <div className="mb-3 rounded-[12px] border border-ink/8 bg-canvas px-4 py-1.5 shadow-[0_12px_28px_-22px_rgba(26,27,30,0.16)]">
                  <ul className="divide-y divide-ink/8">
                    {remainingItems.map((item) => {
                      const isActive = activeOrder === item.order
                      return (
                        <li key={`ach-more-${item.order}`} className="py-3">
                          <button
                            type="button"
                            onClick={() => setActiveOrder(item.order)}
                            className="flex w-full cursor-pointer items-start gap-3 text-left"
                          >
                            <span
                              className={`mt-0.5 w-6 shrink-0 font-serif text-[15px] italic tabular-nums ${
                                isActive ? 'text-accent-wine' : 'text-champagne'
                              }`}
                            >
                              {String(item.order).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                <p className="font-serif text-[15.5px] leading-snug text-ink">
                                  {item.title}
                                </p>
                                <span className="font-geo text-[8.5px] font-medium tracking-[0.14em] text-champagne uppercase">
                                  {item.year}
                                </span>
                              </div>
                              {item.detail && (
                                <p className="mt-0.5 text-[11px] leading-relaxed font-light text-muted">
                                  {item.detail}
                                </p>
                              )}
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex w-full cursor-pointer items-center justify-between rounded-full border border-champagne/40 bg-canvas px-4 py-2.5 text-[11.5px] font-medium text-ink transition-colors hover:border-obsidian"
          >
            <span className="inline-flex items-center gap-2">
              <span className="font-geo text-[9.5px] font-semibold tracking-[0.16em] text-champagne uppercase tabular-nums">
                01 — {totalLabel}
              </span>
              <span>
                {isExpanded
                  ? 'Thu gọn bảng thành tích'
                  : `Xem thêm ${remainingItems.length} thành tích khác`}
              </span>
            </span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-champagne" />
            ) : (
              <ChevronDown className="h-4 w-4 text-champagne" />
            )}
          </button>
        </div>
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
