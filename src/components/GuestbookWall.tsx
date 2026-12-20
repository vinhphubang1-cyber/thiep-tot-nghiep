import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { GuestbookWish } from '../data/invitation'

interface GuestbookWallProps {
  wishes: GuestbookWish[]
}

const EASE_STUDIO = [0.22, 1, 0.36, 1] as const

export function GuestbookWall({ wishes }: GuestbookWallProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const prevLengthRef = useRef(wishes.length)

  useEffect(() => {
    if (wishes.length > prevLengthRef.current) {
      scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
    }
    prevLengthRef.current = wishes.length
  }, [wishes.length])

  return (
    <section
      aria-label="Tường lưu bút lời chúc bạn bè"
      className="relative overflow-hidden bg-paper-stock pt-2 pb-16"
    >
      {/* Continuous cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      <div className="relative">
        {/* Heading */}
        <header className="px-6 text-left">
          <h2 className="font-display text-[30px] leading-[1.18] font-semibold tracking-[-0.015em] text-academic-navy">
            Đôi lời gửi gắm
          </h2>
          <p className="mt-1.5 text-[13px] font-normal text-ink-muted">
            Trượt ngang để đọc thêm lời nhắn từ bạn bè
          </p>
        </header>

        {/* Horizontal scroll-snap taped paper notes */}
        <div
          ref={scrollerRef}
          className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pt-5 pb-6"
        >
          {wishes.map((item, idx) => {
            const tilt = idx % 2 === 0 ? -1.5 : 1.2
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14, rotate: tilt }}
                animate={{ opacity: 1, y: 0, rotate: tilt }}
                transition={{ duration: 0.45, ease: EASE_STUDIO }}
                className="relative flex w-[274px] shrink-0 snap-center flex-col justify-between border border-academic-navy/10 bg-[#FFFDF9] px-5 pt-7 pb-5 text-left shadow-[0_14px_28px_-14px_rgba(27,42,74,0.18),0_3px_8px_-3px_rgba(31,36,45,0.08)]"
              >
                {/* Translucent matte masking tape strip at top center */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-[74px] -translate-x-1/2 border border-academic-navy/[0.06] bg-[#E8DEC8]/75 shadow-[0_1px_2px_rgba(27,42,74,0.08)]"
                  style={{
                    transform: `rotate(${idx % 2 === 0 ? '1.8deg' : '-2.2deg'})`,
                  }}
                />

                <p className="text-[13.5px] leading-[1.7] font-normal text-ink-primary/90">
                  “{item.message}”
                </p>

                <p className="mt-5 text-right font-display text-[17px] font-medium italic text-academic-navy">
                  — {item.author}
                </p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
