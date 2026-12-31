import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Award, Sparkles, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AchievementItem } from '../lib/invitationConfig'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playQuietPress } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

interface FormattedAchievement extends AchievementItem {
  order: number
  categoryLabel: string
  shortBadge: string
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

/** Produces a concise 1-line badge for the 4 outer floating corner tags */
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

/** Minimalist golden laurel branch SVG flanking the #01 centerpiece honor in the detail sheet */
function LaurelBranch({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 44"
      fill="none"
      aria-hidden="true"
      className={`h-8 w-5 shrink-0 text-champagne-soft/90 ${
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
 * Ultra-compact Magazine Editorial Poster Spread + Curated Honor Roll Bottom Sheet:
 * - Outer spread keeps the clean, compact cutout portrait + 4 safe floating corner tags
 *   (no year tags) + pill trigger so the main invitation remains effortless to scroll.
 * - Detail Bottom Sheet presents all honors with luxury editorial pacing:
 *   Obsidian Laurel Medallion (#01), Featured Scholarship Plaque (#02), and Museum Ledger (#03–#07).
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
        const isCityHonor =
          /thành phố/i.test(categoryLabel) || /thành phố/i.test(item.detail)
        return {
          ...item,
          order: idx + 1,
          categoryLabel,
          shortBadge: buildShortBadge(categoryLabel),
          detailChips: parseDetailChips(item.detail),
          isCityHonor,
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
    playQuietPress()
    setHighlightedOrder(focusOrder ?? null)
    setIsSheetOpen(true)
  }

  const totalCount = indexedItems.length
  const calloutItems = indexedItems.slice(0, 4)
  const extraCount = Math.max(0, totalCount - calloutItems.length)

  const heroHonor = indexedItems[0]
  const featuredHonor = indexedItems[1]
  const ledgerHonors = indexedItems.slice(2)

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
        {/* Subtle Editorial Watermark Drifting Behind Portrait (Zero Years) */}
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

      {/* Editorial Honor Roll Bottom Sheet (Zero Years · High-Contrast Magazine Presentation) */}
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
              initial={{ y: 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={{ duration: 0.34, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[88dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[22px] bg-alabaster text-left shadow-2xl sm:rounded-[18px]"
            >
              {/* Drag Handle Pill (Mobile Sheet Cue) */}
              <div className="flex justify-center bg-canvas pt-2.5 sm:hidden">
                <span
                  aria-hidden="true"
                  className="h-1 w-10 rounded-full bg-ink/12"
                />
              </div>

              {/* Sticky Sheet Header (Timeless — No Years, No Year Tabs) */}
              <div className="shrink-0 border-b border-ink/8 bg-canvas px-5 pt-4 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-geo text-[9px] font-semibold tracking-[0.24em] text-champagne uppercase">
                      <Award className="h-3 w-3" strokeWidth={1.7} />
                      <span>HONOR ROLL · HALL OF PRIDE</span>
                    </p>
                    <h3 className="mt-1 font-serif text-[23px] leading-tight font-light text-ink">
                      Trọn bộ {totalCount} dấu ấn nổi bật
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsSheetOpen(false)}
                    aria-label="Đóng bảng thành tích"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-alabaster text-muted transition-colors hover:bg-ink/10 hover:text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </div>

              {/* Scrollable Curated Editorial Showcase Inside Sheet */}
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {/* #01 — Obsidian Golden Laurel Medallion Card */}
                {heroHonor && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE_CINEMA }}
                    className={`cta-sheen relative overflow-hidden rounded-[15px] border bg-obsidian px-4 py-4.5 text-center shadow-[0_16px_34px_-18px_rgba(26,27,30,0.55)] ${
                      highlightedOrder === heroHonor.order
                        ? 'border-champagne ring-1 ring-champagne/60'
                        : 'border-champagne/40'
                    }`}
                  >
                    <p className="font-geo text-[8.5px] font-semibold tracking-[0.26em] text-champagne-soft/85 uppercase">
                      01 · {heroHonor.categoryLabel}
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-2.5">
                      <LaurelBranch />
                      <h4 className="font-serif text-[23px] leading-tight font-light tracking-[0.01em] text-white">
                        {heroHonor.title}
                      </h4>
                      <LaurelBranch mirrored />
                    </div>
                    {heroHonor.detail.trim() && (
                      <p className="mt-1.5 text-[11.5px] font-light text-white/70">
                        {heroHonor.detail}
                      </p>
                    )}
                  </motion.div>
                )}

                {/* #02 — Champagne-Trimmed Scholarship Spotlight Card */}
                {featuredHonor && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: 0.05,
                      ease: EASE_CINEMA,
                    }}
                    className={`relative overflow-hidden rounded-[15px] border bg-canvas px-4 py-3.5 shadow-[0_10px_24px_-18px_rgba(26,27,30,0.2)] ${
                      highlightedOrder === featuredHonor.order
                        ? 'border-accent-wine/50 ring-1 ring-accent-wine/25'
                        : 'border-champagne/42'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-champagne via-champagne/75 to-champagne-soft/30"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 right-3.5 font-serif text-[40px] leading-none font-light italic text-champagne/20 tabular-nums select-none"
                    >
                      02
                    </span>

                    <div className="relative pr-9">
                      <p className="inline-flex items-center gap-1.5 font-geo text-[8.5px] font-semibold tracking-[0.2em] text-champagne uppercase">
                        <Sparkles className="h-3 w-3" strokeWidth={1.7} />
                        <span>{featuredHonor.categoryLabel}</span>
                      </p>
                      <h4 className="mt-1 font-serif text-[19px] leading-snug font-normal text-ink">
                        {featuredHonor.title}
                      </h4>
                    </div>

                    {featuredHonor.detailChips.length > 0 ? (
                      <div className="relative mt-2.5 flex flex-wrap gap-1.5">
                        {featuredHonor.detailChips.map((chip) => (
                          <span
                            key={chip}
                            className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-alabaster px-2.5 py-1 font-geo text-[10.5px] font-medium text-ink/90"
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
                        <p className="mt-1.5 text-[11.5px] leading-relaxed font-light text-muted">
                          {featuredHonor.detail}
                        </p>
                      )
                    )}
                  </motion.div>
                )}

                {/* #03–#07 — Curated Museum-Style Editorial Ledger */}
                {ledgerHonors.length > 0 && (
                  <div className="overflow-hidden rounded-[15px] border border-ink/8 bg-canvas shadow-[0_10px_24px_-18px_rgba(26,27,30,0.16)]">
                    <div className="flex items-center justify-between border-b border-ink/8 bg-alabaster/65 px-4 py-2">
                      <span className="font-geo text-[8.5px] font-semibold tracking-[0.2em] text-muted uppercase">
                        Vinh danh & Hành trình cống hiến
                      </span>
                      <span className="font-serif text-[12px] italic text-champagne tabular-nums">
                        03 — {String(totalCount).padStart(2, '0')}
                      </span>
                    </div>

                    <ul className="divide-y divide-ink/8">
                      {ledgerHonors.map((item, idx) => {
                        const isHighlighted = highlightedOrder === item.order
                        return (
                          <motion.li
                            key={`sheet-ach-${item.order}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.36,
                              delay: 0.08 + idx * 0.04,
                              ease: EASE_CINEMA,
                            }}
                            className={`relative flex items-start gap-3 px-4 py-3.5 transition-colors ${
                              isHighlighted ? 'bg-alabaster/90' : 'bg-canvas'
                            }`}
                          >
                            {isHighlighted && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-y-2.5 left-0 w-[2.5px] rounded-r-full bg-accent-wine"
                              />
                            )}

                            <span
                              className={`mt-0.5 w-6 shrink-0 font-serif text-[17px] leading-none font-light italic tabular-nums ${
                                isHighlighted || item.isCityHonor
                                  ? 'text-accent-wine'
                                  : 'text-champagne'
                              }`}
                            >
                              {String(item.order).padStart(2, '0')}
                            </span>

                            <div className="min-w-0 flex-1">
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

                              <p className="mt-1 font-serif text-[16px] leading-[1.36] font-normal text-ink">
                                {item.title}
                              </p>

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
                          </motion.li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Clean Footer Bar */}
              <div className="shrink-0 border-t border-ink/8 bg-canvas px-5 py-3 text-center">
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
