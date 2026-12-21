import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'framer-motion'
import { MoveHorizontal } from 'lucide-react'
import { BEFORE_AFTER_MEMORY } from '../data/invitation'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Interactive 2022 -> 2026 Before / After Editorial Comparison Slider.
 * Guests drag left or right across the 4:3 frame to relive freshman year -> graduation day.
 */
export function BeforeAfterSlider() {
  const [position, setPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const updatePosition = (clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.max(4, Math.min(96, pct)))
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    updatePosition(e.clientX)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    updatePosition(e.clientX)
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  return (
    <section
      aria-label="So sánh khoảnh khắc năm nhất 2022 và ngày tốt nghiệp 2026"
      className="relative overflow-hidden bg-canvas px-6 pt-4 pb-16 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          THEN & NOW · 2022 ⇄ 2026
        </p>
        <h2 className="mx-auto mt-1.5 max-w-[300px] font-serif text-[26px] leading-snug font-light text-balance text-ink">
          Bốn năm trong một cái kéo tay
        </h2>
        <p className="mt-1 text-[12.5px] font-light text-muted">
          Kéo thanh ngang qua lại để xem hành trình từ ngày đầu nhập học
        </p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: EASE_CINEMA }}
        className="mt-6"
      >
        <div
          ref={containerRef}
          role="slider"
          tabIndex={0}
          aria-label="Kéo để so sánh ảnh năm nhất 2022 và tốt nghiệp 2026"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(position)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setPosition((p) => Math.max(4, p - 6))
            if (e.key === 'ArrowRight') setPosition((p) => Math.min(96, p + 6))
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative aspect-[4/3] w-full cursor-ew-resize overflow-hidden rounded-[10px] border border-ink/10 bg-alabaster shadow-[0_18px_40px_-20px_rgba(26,27,30,0.28)] select-none touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          {/* Base Layer: 2026 Graduation Day (Right Side) */}
          <img
            src={BEFORE_AFTER_MEMORY.afterSrc}
            alt={BEFORE_AFTER_MEMORY.afterAlt}
            draggable={false}
            className="editorial-photo pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Clipped Top Layer: 2022 Freshman Year (Left Side) */}
          <div
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            className="pointer-events-none absolute inset-0"
          >
            <img
              src={BEFORE_AFTER_MEMORY.beforeSrc}
              alt={BEFORE_AFTER_MEMORY.beforeAlt}
              draggable={false}
              className="editorial-photo h-full w-full object-cover object-center"
            />
          </div>

          {/* Subtle Corner Year Badges */}
          <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/35 bg-obsidian/65 px-2.5 py-1 font-geo text-[9px] font-medium tracking-[0.2em] text-white uppercase backdrop-blur-sm">
            {BEFORE_AFTER_MEMORY.beforeLabel}
          </span>
          <span className="pointer-events-none absolute top-3 right-3 rounded-full border border-champagne-soft/45 bg-obsidian/72 px-2.5 py-1 font-geo text-[9px] font-medium tracking-[0.2em] text-champagne-soft uppercase backdrop-blur-sm">
            {BEFORE_AFTER_MEMORY.afterLabel}
          </span>

          {/* Vertical Champagne Hairline Divider + Tactile Circular Handle */}
          <div
            style={{ left: `${position}%` }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-[1.5px] -translate-x-1/2 bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.45)]"
          >
            <div
              className={`absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-soft/80 bg-obsidian/88 text-champagne-soft shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur-md transition-transform ${
                isDragging ? 'scale-110' : 'scale-100'
              }`}
            >
              <MoveHorizontal className="h-4 w-4" strokeWidth={1.8} />
            </div>
          </div>

          {/* Bottom soft caption gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent"
          />
          <p className="pointer-events-none absolute inset-x-4 bottom-2.5 text-center text-[11.5px] font-light text-white/95 drop-shadow">
            {BEFORE_AFTER_MEMORY.caption}
          </p>
        </div>

        {/* Quick 1-tap toggle hints below slider */}
        <div className="mt-3 flex items-center justify-between px-1 text-[11px] font-light text-muted">
          <button
            type="button"
            onClick={() => setPosition(88)}
            className="cursor-pointer transition-colors hover:text-ink"
          >
            ← Xem 2022
          </button>
          <button
            type="button"
            onClick={() => setPosition(50)}
            className="cursor-pointer font-geo text-[9.5px] tracking-[0.18em] text-champagne uppercase hover:text-ink"
          >
            Cân bằng 50/50
          </button>
          <button
            type="button"
            onClick={() => setPosition(12)}
            className="cursor-pointer transition-colors hover:text-ink"
          >
            Xem 2026 →
          </button>
        </div>
      </motion.div>
    </section>
  )
}
