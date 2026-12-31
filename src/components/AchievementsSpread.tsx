import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Award, Sparkles, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AchievementItem } from '../lib/invitationConfig'
import { getDisplayImageSrc } from '../utils/responsiveImage'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

interface FormattedAchievement extends AchievementItem {
  order: number
  categoryLabel: string
  shortBadge: string
  detailParts: string[]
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

/** Produces a concise 1-line label for the 4 outer floating corner tags */
function buildShortBadge(categoryLabel: string): string {
  if (/tốt nghiệp/i.test(categoryLabel)) return 'TỐT NGHIỆP'
  if (/học bổng/i.test(categoryLabel)) return 'HỌC BỔNG'
  if (/thành phố/i.test(categoryLabel)) return 'CẤP THÀNH PHỐ'
  if (/cấp trường/i.test(categoryLabel)) return 'CẤP TRƯỜNG'
  if (/chiến dịch|chỉ huy/i.test(categoryLabel)) return 'CHIẾN DỊCH'
  if (/đoàn|hội/i.test(categoryLabel)) return 'ĐOÀN – HỘI'
  return categoryLabel.length > 16
    ? `${categoryLabel.slice(0, 15).trim()}…`
    : categoryLabel
}

/** Splits multi-item detail strings (separated by · or ;) for crisp typographic separators */
function parseDetailParts(detail: string): string[] {
  const trimmed = detail.trim()
  if (!trimmed) return []
  return trimmed
    .split(/\s*[·;]\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
}

/**
 * Compact Magazine Editorial Poster Spread + Pure Typographic Honor Roll Bottom Sheet:
 * - Outer spread preserves the clean cutout portrait + 4 safe floating corner callouts
 *   + single trigger pill (zero year badges).
 * - Detail Bottom Sheet uses pure Kinfolk/CineLove editorial typography on crisp white:
 *   generous breathing room, italic folio numerals, fine hairline dividers, zero gimmicky icons/bars.
 */
export function AchievementsSpread() {
  const { config } = useInvitationConfig()
  const sectionRef = useRef<HTMLElement | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [highlightedOrder, setHighlightedOrder] = useState<number | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const watermarkY = useTransform(scrollYProgress, [0, 1], [-12, 16])
  const cutoutScale = useTransform(scrollYProgress, [0, 1], [0.97, 1.03])

  const indexedItems = useMemo<FormattedAchievement[]>(
    () =>
      config.achievements.map((item, idx) => {
        const categoryLabel = formatCategoryLabel(item.year)
        return {
          ...item,
          order: idx + 1,
          categoryLabel,
          shortBadge: buildShortBadge(categoryLabel),
          detailParts: parseDetailParts(item.detail),
        }
      }),
    [config.achievements],
  )

  // Lock body scroll cleanly while the Honor Roll detail sheet is open
  useEffect(() => {
    if (!isSheetOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSheetOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isSheetOpen])

  const openSheet = (focusOrder?: number) => {
    setHighlightedOrder(focusOrder ?? null)
    setIsSheetOpen(true)
  }

  const totalCount = indexedItems.length
  const calloutItems = indexedItems.slice(0, 4)
  const extraCount = Math.max(0, totalCount - calloutItems.length)

  // Four safe outer corner slots framing the centered graduate portrait without touching the face
  const cornerPositions = [
    'top-3.5 left-3 text-left',
    'top-4 right-3 text-right',
    'bottom-[68px] left-3 text-left',
    'bottom-[64px] right-3 text-right',
  ] as const

  const floatDelays = [0, 0.7, 1.3, 0.4]

  return (
    <section
      ref={sectionRef}
      aria-label="Thành tích và dấu ấn 4 năm đại học"
      className="relative overflow-hidden bg-alabaster px-5 pt-14 pb-14 text-center"
    >
      {/* Compact Centered Editorial Header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
        className="relative z-10"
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
        <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed font-light text-muted">
          {config.achievementsSubtitle}
        </p>
      </motion.header>

      {/* Compact Magazine Cover Poster: Centered Cutout Portrait + 4 Floating Corner Callouts */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mx-auto mt-6 h-[356px] w-full overflow-hidden rounded-[16px] border border-champagne/28 bg-canvas shadow-[0_22px_48px_-28px_rgba(26,27,30,0.2)]"
      >
        {/* Subtle Editorial Watermark Drifting Behind Portrait (No Years) */}
        <motion.div
          aria-hidden="true"
          style={{ y: watermarkY }}
          className="pointer-events-none absolute inset-x-0 top-12 flex flex-col items-center select-none"
        >
          <span className="font-serif text-[76px] leading-[0.88] font-light tracking-[0.04em] text-ink/[0.045] uppercase">
            HONORS
          </span>
          <span className="mt-1 font-geo text-[10px] font-medium tracking-[0.42em] text-champagne/35 uppercase">
            GRADUATION ARCHIVE
          </span>
        </motion.div>

        {/* Warm Diffused Champagne Spotlight Directly Behind Graduate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 h-[290px] w-[230px] -translate-x-1/2 rounded-full bg-radial from-champagne-soft/50 via-champagne-soft/16 to-transparent blur-2xl"
        />

        {/* Centered Transparent Cutout Portrait Anchored Cleanly on Bottom Edge */}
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
            className="h-[316px] w-auto max-w-[230px] object-contain object-bottom drop-shadow-[0_18px_26px_rgba(26,27,30,0.18)]"
          />
        </motion.div>

        {/* Soft bottom vignette fade so bottom CTA pill stays crisp against gown */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-20 bg-gradient-to-t from-canvas/85 via-canvas/25 to-transparent"
        />

        {/* 4 Sleek Floating Callout Tags Placed Safely in Outer Corners (No Years) */}
        {calloutItems.map((item, idx) => (
          <motion.button
            key={`poster-tag-${item.order}`}
            type="button"
            onClick={() => openSheet(item.order)}
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            animate={{ y: [0, idx % 2 === 0 ? -3.5 : 3.5, 0] }}
            transition={{
              opacity: { duration: 0.6, delay: 0.12 + idx * 0.08 },
              scale: { duration: 0.6, delay: 0.12 + idx * 0.08 },
              y: {
                duration: 4.8 + idx * 0.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: floatDelays[idx],
              },
            }}
            whileTap={{ scale: 0.96 }}
            className={`absolute z-20 max-w-[132px] cursor-pointer rounded-[10px] border border-champagne/32 bg-canvas/92 px-2.5 py-2 shadow-[0_10px_24px_-12px_rgba(26,27,30,0.22)] backdrop-blur-md transition-colors hover:border-obsidian ${cornerPositions[idx]}`}
          >
            <span className="block truncate font-geo text-[8px] font-semibold tracking-[0.15em] text-champagne uppercase">
              {item.shortBadge}
            </span>
            <span className="mt-0.5 line-clamp-2 block font-serif text-[12.5px] leading-tight font-normal text-ink">
              {item.title}
            </span>
          </motion.button>
        ))}

        {/* Bottom-Center Trigger Pill to Open Full Honor Roll Detail Sheet */}
        <div className="absolute inset-x-0 bottom-3.5 z-30 flex justify-center px-4">
          <motion.button
            type="button"
            onClick={() => openSheet(undefined)}
            whileHover={{ y: -1.5, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="cta-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-4.5 py-2 text-[11px] font-medium text-white shadow-[0_14px_28px_-10px_rgba(26,27,30,0.55)]"
          >
            <Sparkles
              className="h-3.5 w-3.5 text-champagne-soft"
              strokeWidth={1.7}
            />
            <span>
              {extraCount > 0
                ? `+${extraCount} dấu ấn khác · Xem đủ ${totalCount}`
                : `Xem chi tiết ${totalCount} dấu ấn`}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-champagne-soft" />
          </motion.button>
        </div>
      </motion.div>

      {/* Compact Editorial Motto Footnote */}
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

      {/* Pure Editorial Typography Honor Roll Sheet (Zero Decorative Clutter, Zero Years) */}
      <AnimatePresence>
        {isSheetOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Trọn bộ ${totalCount} thành tích nổi bật`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setIsSheetOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[3px] sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 44, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 32, opacity: 0 }}
              transition={{ duration: 0.34, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[86dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[20px] bg-canvas text-left shadow-2xl sm:rounded-[16px]"
            >
              {/* Clean Editorial Masthead (Pure Typography) */}
              <div className="shrink-0 border-b border-ink/10 bg-canvas px-6 pt-6 pb-4.5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
                      HONOR ROLL
                    </p>
                    <h3 className="mt-1.5 font-serif text-[26px] leading-[1.12] font-light text-ink">
                      Trọn bộ {totalCount} dấu ấn
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsSheetOpen(false)}
                    aria-label="Đóng bảng thành tích"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-alabaster hover:text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              {/* Scrollable Pure Editorial Ledger on Crisp White */}
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
                <ol className="divide-y divide-ink/10">
                  {indexedItems.map((item, idx) => {
                    const isHighlighted = highlightedOrder === item.order
                    const isLead = idx === 0
                    return (
                      <motion.li
                        key={`sheet-ach-${item.order}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: idx * 0.035,
                          ease: EASE_CINEMA,
                        }}
                        className={`grid grid-cols-[28px_1fr] items-baseline gap-3.5 py-4.5 transition-colors ${
                          isHighlighted
                            ? '-mx-3 rounded-[10px] bg-alabaster px-3'
                            : ''
                        }`}
                      >
                        <span
                          className={`font-serif text-[17px] leading-none font-light italic tabular-nums ${
                            isHighlighted ? 'text-accent-wine' : 'text-champagne'
                          }`}
                        >
                          {String(item.order).padStart(2, '0')}
                        </span>

                        <div className="min-w-0">
                          <p className="font-geo text-[8.5px] font-medium tracking-[0.22em] text-muted uppercase">
                            {item.categoryLabel}
                          </p>
                          <p
                            className={`mt-1 font-serif font-normal text-ink ${
                              isLead
                                ? 'text-[21px] leading-[1.25]'
                                : 'text-[17px] leading-[1.38]'
                            }`}
                          >
                            {item.title}
                          </p>

                          {item.detailParts.length > 1 ? (
                            <p className="mt-1.5 text-[12px] leading-[1.65] font-light text-ink/70">
                              {item.detailParts.map((part, pIdx) => (
                                <span key={part}>
                                  {pIdx > 0 && (
                                    <span
                                      aria-hidden="true"
                                      className="mx-1.5 text-champagne"
                                    >
                                      ·
                                    </span>
                                  )}
                                  <span>{part}</span>
                                </span>
                              ))}
                            </p>
                          ) : (
                            item.detail.trim() && (
                              <p className="mt-1 text-[12px] leading-[1.6] font-light text-muted">
                                {item.detail}
                              </p>
                            )
                          )}
                        </div>
                      </motion.li>
                    )
                  })}
                </ol>
              </div>

              {/* Minimal Footer Bar */}
              <div className="shrink-0 border-t border-ink/8 bg-canvas px-6 py-3.5 text-center">
                <button
                  type="button"
                  onClick={() => setIsSheetOpen(false)}
                  className="w-full cursor-pointer rounded-full bg-obsidian py-2.5 font-geo text-[10.5px] font-medium tracking-[0.18em] text-white uppercase hover:opacity-92"
                >
                  Đóng lại
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
