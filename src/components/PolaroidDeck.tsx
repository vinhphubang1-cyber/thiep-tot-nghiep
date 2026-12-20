import { useEffect, useRef, useState } from 'react'
import { motion, type PanInfo } from 'framer-motion'
import { POLAROID_MEMORIES, type PolaroidMemory } from '../data/invitation'

const STACK_SLOTS = [
  { rotate: -3, y: 0, scale: 1, zIndex: 30 },
  { rotate: 2, y: 10, scale: 0.965, zIndex: 20 },
  { rotate: -1, y: 20, scale: 0.93, zIndex: 10 },
] as const

interface FlyingState {
  index: number
  direction: 1 | -1
}

export function PolaroidDeck() {
  const [order, setOrder] = useState<number[]>(() =>
    POLAROID_MEMORIES.map((_, idx) => idx),
  )
  const [flying, setFlying] = useState<FlyingState | null>(null)
  const draggedRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const advanceCard = (direction: 1 | -1) => {
    if (flying !== null) return
    const topIndex = order[0]
    setFlying({ index: topIndex, direction })

    timerRef.current = window.setTimeout(() => {
      setOrder((prev) => [...prev.slice(1), prev[0]])
      setFlying(null)
      timerRef.current = null
    }, 230)
  }

  const handleDragStart = () => {
    draggedRef.current = true
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const swipedFarEnough =
      Math.abs(info.offset.x) > 68 || Math.abs(info.velocity.x) > 320

    if (swipedFarEnough) {
      const direction: 1 | -1 = info.offset.x >= 0 ? 1 : -1
      advanceCard(direction)
    }

    window.setTimeout(() => {
      draggedRef.current = false
    }, 80)
  }

  const handleTapTopCard = () => {
    if (draggedRef.current) return
    advanceCard(1)
  }

  const currentNumber = order[0] + 1
  const totalCount = POLAROID_MEMORIES.length

  return (
    <section
      aria-label="Chồng ảnh kỷ niệm Polaroid"
      className="relative overflow-hidden bg-paper-stock px-6 pt-4 pb-20"
    >
      {/* Continuous paper grain texture */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
      />

      <div className="relative flex flex-col items-center">
        {/* Interactive Polaroid stack stage */}
        <div className="relative flex h-[396px] w-full items-center justify-center sm:h-[412px]">
          {POLAROID_MEMORIES.map((memory: PolaroidMemory, index: number) => {
            const stackPosition = order.indexOf(index)
            const isTop = stackPosition === 0
            const isFlying = flying?.index === index
            const slot = STACK_SLOTS[stackPosition] ?? STACK_SLOTS[2]

            const targetX = isFlying ? flying.direction * 300 : 0
            const targetY = isFlying ? -12 : slot.y
            const targetRotate = isFlying ? flying.direction * 14 : slot.rotate
            const targetScale = isFlying ? 0.98 : slot.scale
            const targetOpacity = isFlying ? 0.72 : 1

            return (
              <motion.article
                key={memory.id}
                role={isTop ? 'button' : undefined}
                tabIndex={isTop ? 0 : -1}
                aria-label={
                  isTop
                    ? `${memory.caption} — Chạm hoặc kéo để xem ảnh tiếp theo`
                    : memory.caption
                }
                drag={isTop && flying === null ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.85}
                dragMomentum={false}
                dragSnapToOrigin
                onDragStart={isTop ? handleDragStart : undefined}
                onDragEnd={isTop ? handleDragEnd : undefined}
                onClick={isTop ? handleTapTopCard : undefined}
                onKeyDown={
                  isTop
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          advanceCard(1)
                        }
                      }
                    : undefined
                }
                whileDrag={isTop ? { scale: 1.02, cursor: 'grabbing' } : undefined}
                animate={{
                  x: targetX,
                  y: targetY,
                  rotate: targetRotate,
                  scale: targetScale,
                  opacity: targetOpacity,
                  zIndex: isFlying ? 40 : slot.zIndex,
                }}
                transition={{
                  type: 'spring',
                  stiffness: isFlying ? 270 : 230,
                  damping: isFlying ? 25 : 24,
                  mass: 0.88,
                }}
                style={{
                  touchAction: isTop ? 'pan-y' : 'auto',
                }}
                className={`absolute w-[286px] max-w-[78vw] select-none bg-[#FFFDF9] p-3.5 pb-6 shadow-[0_18px_36px_-14px_rgba(27,42,74,0.22),0_4px_12px_-4px_rgba(31,36,45,0.1)] ring-1 ring-academic-navy/[0.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy/40 ${
                  isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                }`}
              >
                {/* Square instant-photo window */}
                <div className="relative aspect-square w-full overflow-hidden bg-desk-linen/40 ring-1 ring-inset ring-academic-navy/10">
                  <img
                    src={memory.src}
                    alt={memory.alt}
                    draggable={false}
                    className="h-full w-full scale-[1.08] object-cover object-center pointer-events-none"
                  />
                </div>

                {/* Classic thicker Polaroid bottom chin with italic Fraunces caption */}
                <p className="mt-4 min-h-[44px] px-1 text-center font-display text-[16px] leading-[1.42] font-normal italic text-balance text-academic-navy/90">
                  {memory.caption}
                </p>
              </motion.article>
            )
          })}
        </div>

        {/* Single quiet caption & live counter below the deck */}
        <p
          aria-live="polite"
          className="mt-6 text-center text-[13px] font-normal tracking-[0.02em] text-ink-muted"
        >
          Chạm hoặc kéo ảnh để xem tiếp ({currentNumber}/{totalCount})
        </p>
      </div>
    </section>
  )
}
