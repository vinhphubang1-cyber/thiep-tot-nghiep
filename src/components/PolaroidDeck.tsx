import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { POLAROID_MEMORIES, type PolaroidMemory } from '../data/invitation'
import { playCardFlick } from '../utils/soundEffects'

const STACK_SLOTS = [
  { rotate: -3, y: 0, scale: 1, zIndex: 30 },
  { rotate: 2, y: 10, scale: 0.965, zIndex: 20 },
  { rotate: -1, y: 20, scale: 0.93, zIndex: 10 },
] as const

interface FlyingState {
  index: number
  direction: 1 | -1
}

function ActivePolaroidCard({
  memory,
  isFlying,
  flyDirection,
  onAdvance,
}: {
  memory: PolaroidMemory
  isFlying: boolean
  flyDirection: 1 | -1
  onAdvance: (direction: 1 | -1) => void
}) {
  const dragX = useMotionValue(0)
  const dragRotate = useTransform(dragX, [-180, 0, 180], [-15, -3, 13])
  const dragShadow = useTransform(
    dragX,
    [-160, 0, 160],
    [
      '0 28px 48px -14px rgba(27,42,74,0.34), 0 8px 18px -6px rgba(31,36,45,0.16)',
      '0 18px 36px -14px rgba(27,42,74,0.22), 0 4px 12px -4px rgba(31,36,45,0.1)',
      '0 28px 48px -14px rgba(27,42,74,0.34), 0 8px 18px -6px rgba(31,36,45,0.16)',
    ],
  )
  const draggedRef = useRef(false)

  const handleDragStart = () => {
    draggedRef.current = true
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const swipedFarEnough =
      Math.abs(info.offset.x) > 65 || Math.abs(info.velocity.x) > 310

    if (swipedFarEnough) {
      onAdvance(info.offset.x >= 0 ? 1 : -1)
    }

    window.setTimeout(() => {
      draggedRef.current = false
    }, 80)
  }

  const handleTap = () => {
    if (draggedRef.current) return
    onAdvance(1)
  }

  return (
    <motion.article
      role="button"
      tabIndex={0}
      aria-label={`${memory.caption} — Chạm hoặc kéo để xem ảnh tiếp theo`}
      drag={!isFlying ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      dragMomentum={false}
      dragSnapToOrigin
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onAdvance(1)
        }
      }}
      whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
      style={{
        x: dragX,
        rotate: isFlying ? undefined : dragRotate,
        boxShadow: dragShadow,
        touchAction: 'pan-y',
      }}
      animate={
        isFlying
          ? {
              x: flyDirection * 310,
              y: -14,
              rotate: flyDirection * 16,
              scale: 0.98,
              opacity: 0.65,
              zIndex: 40,
            }
          : {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              zIndex: 30,
            }
      }
      transition={{
        type: 'spring',
        stiffness: isFlying ? 270 : 240,
        damping: isFlying ? 25 : 24,
        mass: 0.88,
      }}
      className="absolute w-[286px] max-w-[78vw] cursor-grab select-none bg-[#FFFDF9] p-3.5 pb-6 ring-1 ring-academic-navy/[0.08] active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy/40"
    >
      {/* Square instant-photo window with subtle Polaroid developing flash-to-sharp reveal */}
      <div className="relative aspect-square w-full overflow-hidden bg-desk-linen/40 ring-1 ring-inset ring-academic-navy/10">
        <motion.img
          key={`develop-${memory.id}`}
          src={memory.src}
          alt={memory.alt}
          draggable={false}
          initial={{
            filter: 'brightness(1.15) contrast(0.92) saturate(0.78) blur(1.2px)',
          }}
          animate={{
            filter: 'brightness(1) contrast(1) saturate(1) blur(0px)',
          }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none h-full w-full scale-[1.08] object-cover object-center"
        />
      </div>

      {/* Classic thicker Polaroid bottom chin with balanced italic Fraunces caption */}
      <p className="mt-4 min-h-[44px] px-1 text-center font-display text-[16px] leading-[1.42] font-normal italic text-balance text-academic-navy/90">
        {memory.caption}
      </p>
    </motion.article>
  )
}

export function PolaroidDeck() {
  const [order, setOrder] = useState<number[]>(() =>
    POLAROID_MEMORIES.map((_, idx) => idx),
  )
  const [flying, setFlying] = useState<FlyingState | null>(null)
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
    playCardFlick()
    const topIndex = order[0]
    setFlying({ index: topIndex, direction })

    timerRef.current = window.setTimeout(() => {
      setOrder((prev) => [...prev.slice(1), prev[0]])
      setFlying(null)
      timerRef.current = null
    }, 235)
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
        <div className="relative flex h-[402px] w-full items-center justify-center sm:h-[416px]">
          {POLAROID_MEMORIES.map((memory, index) => {
            const stackPosition = order.indexOf(index)
            const isTop = stackPosition === 0
            const isFlying = flying?.index === index

            if (isTop) {
              return (
                <ActivePolaroidCard
                  key={memory.id}
                  memory={memory}
                  isFlying={isFlying}
                  flyDirection={flying?.direction ?? 1}
                  onAdvance={advanceCard}
                />
              )
            }

            const slot = STACK_SLOTS[stackPosition] ?? STACK_SLOTS[2]

            return (
              <motion.article
                key={memory.id}
                aria-hidden="true"
                animate={{
                  x: 0,
                  y: slot.y,
                  rotate: slot.rotate,
                  scale: slot.scale,
                  opacity: 1,
                  zIndex: slot.zIndex,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 230,
                  damping: 24,
                  mass: 0.88,
                }}
                className="pointer-events-none absolute w-[286px] max-w-[78vw] select-none bg-[#FFFDF9] p-3.5 pb-6 shadow-[0_16px_32px_-14px_rgba(27,42,74,0.2),0_4px_10px_-4px_rgba(31,36,45,0.08)] ring-1 ring-academic-navy/[0.07]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-desk-linen/40 ring-1 ring-inset ring-academic-navy/10">
                  <img
                    src={memory.src}
                    alt=""
                    draggable={false}
                    className="h-full w-full scale-[1.08] object-cover object-center"
                  />
                </div>
                <p className="mt-4 min-h-[44px] px-1 text-center font-display text-[16px] leading-[1.42] font-normal italic text-balance text-academic-navy/90">
                  {memory.caption}
                </p>
              </motion.article>
            )
          })}
        </div>

        {/* Subtle progress dashes + counter below the deck */}
        <div className="mt-5 flex flex-col items-center gap-2.5">
          <div aria-hidden="true" className="flex items-center gap-1.5">
            {POLAROID_MEMORIES.map((mem, idx) => (
              <span
                key={mem.id}
                className={`block h-[2px] transition-all duration-300 ${
                  order[0] === idx
                    ? 'w-5 bg-academic-navy'
                    : 'w-2 bg-academic-navy/25'
                }`}
              />
            ))}
          </div>
          <p
            aria-live="polite"
            className="text-center text-[13px] font-normal tracking-[0.02em] text-ink-muted"
          >
            Chạm hoặc kéo ảnh để xem tiếp ({currentNumber}/{totalCount})
          </p>
        </div>
      </div>
    </section>
  )
}
