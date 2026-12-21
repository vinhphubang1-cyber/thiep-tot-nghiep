import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { GuestbookWish } from '../data/invitation'

interface GuestbookWallProps {
  wishes: GuestbookWish[]
}

const EASE_CINEMA = [0.19, 1, 0.22, 1] as const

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
        <header className="px-6 text-left">
          <h2 className="font-display text-[30px] leading-[1.18] font-semibold tracking-[-0.015em] text-academic-navy">
            Đôi lời gửi gắm
          </h2>
          <p className="mt-1.5 text-[13px] font-normal text-ink-muted">
            Trượt ngang để đọc thêm lời nhắn từ bạn bè
          </p>
        </header>

        {/* Horizontal scroll-snap ruled journal cards with muted hand-torn washi tape */}
        <div
          ref={scrollerRef}
          className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pt-6 pb-6"
        >
          {wishes.map((item, idx) => {
            const tilt = idx % 2 === 0 ? -0.8 : 0.7
            const tapeTilt = idx % 2 === 0 ? '1.4deg' : '-1.6deg'

            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10, rotate: tilt }}
                animate={{ opacity: 1, y: 0, rotate: tilt }}
                transition={{ duration: 0.6, ease: EASE_CINEMA }}
                className="ruled-notebook relative flex w-[274px] shrink-0 snap-center flex-col justify-between border border-academic-navy/10 bg-[#FCFBF8] px-5 pt-8 pb-5 text-left shadow-[0_14px_28px_-16px_rgba(27,32,41,0.16),0_3px_8px_-3px_rgba(28,30,34,0.06)]"
              >
                <img
                  src="/assets/washi-tape.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  style={{ transform: `translateX(-50%) rotate(${tapeTilt})` }}
                  className="pointer-events-none absolute -top-3.5 left-1/2 w-[92px] opacity-85 saturate-[0.6] select-none drop-shadow-[0_2px_3px_rgba(27,32,41,0.1)]"
                />

                <p className="text-[13.5px] leading-[24px] font-normal text-ink-primary/90">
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
