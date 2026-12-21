import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Sparkles } from 'lucide-react'
import { INVITATION_INFO } from '../data/invitation'
import { fireChampagneBurst } from '../utils/confetti'
import { playFoilScratchTick, playRevealChime } from '../utils/soundEffects'

interface ScratchRevealCardProps {
  guestName: string
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const
const CANVAS_W = 360
const CANVAS_H = 196

/**
 * Interactive Champagne Gold-Foil Scratch-to-Reveal Card.
 * Guests physically rub away brushed metallic gold foil with finger/cursor
 * to uncover a personalized secret note.
 */
export function ScratchRevealCard({ guestName }: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isScratchingRef = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const strokeCountRef = useRef(0)

  const [isRevealed, setIsRevealed] = useState(false)
  const [scratchPercent, setScratchPercent] = useState(0)

  const paintFoilLayer = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 2, 2)
    canvas.width = CANVAS_W * dpr
    canvas.height = CANVAS_H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    // 1. Rich Brushed Champagne Gold Metallic Foil Gradient
    const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H)
    grad.addColorStop(0, '#DFCCA8')
    grad.addColorStop(0.28, '#C8AC7B')
    grad.addColorStop(0.54, '#E8D8BA')
    grad.addColorStop(0.78, '#B89768')
    grad.addColorStop(1, '#D7BF93')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // 2. Subtle Brushed Satin Diagonal Foil Grain
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.lineWidth = 1
    for (let i = -CANVAS_H; i < CANVAS_W + CANVAS_H; i += 9) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i - CANVAS_H * 0.45, CANVAS_H)
      ctx.stroke()
    }

    // 3. Delicate Recessed Inner Hairline Frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'
    ctx.lineWidth = 1
    ctx.strokeRect(10, 10, CANVAS_W - 20, CANVAS_H - 20)

    // 4. Embossed Foil Instruction Typography
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(26, 27, 30, 0.72)'
    ctx.font = '600 10.5px "Manrope", sans-serif'
    ctx.fillText('CHÀ NHẸ LỚP NHŨ VÀNG', CANVAS_W / 2, CANVAS_H / 2 - 12)

    ctx.fillStyle = 'rgba(26, 27, 30, 0.88)'
    ctx.font = 'italic 400 22px "Newsreader", Georgia, serif'
    ctx.fillText('Mở lời nhắn bí mật', CANVAS_W / 2, CANVAS_H / 2 + 16)

    ctx.fillStyle = 'rgba(26, 27, 30, 0.55)'
    ctx.font = '500 9.5px "Manrope", sans-serif'
    ctx.fillText('SCRATCH TO REVEAL · 15.08.2027', CANVAS_W / 2, CANVAS_H / 2 + 42)
  }, [])

  useEffect(() => {
    if (!isRevealed) {
      paintFoilLayer()
    }
  }, [isRevealed, paintFoilLayer])

  const triggerReveal = useCallback(() => {
    setIsRevealed(true)
    setScratchPercent(100)
    playRevealChime()

    const canvas = canvasRef.current
    if (canvas) {
      const rect = canvas.getBoundingClientRect()
      fireChampagneBurst(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight,
      )
    } else {
      fireChampagneBurst(0.5, 0.55)
    }
  }, [])

  const measureClearedRatio = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const { width, height } = canvas
    const data = ctx.getImageData(0, 0, width, height).data
    let transparent = 0
    let sampled = 0
    // Fast strided sampling for instant 60fps performance
    const step = 4 * 24
    for (let i = 3; i < data.length; i += step) {
      sampled += 1
      if (data[i] < 40) transparent += 1
    }

    const pct = sampled > 0 ? Math.round((transparent / sampled) * 100) : 0
    setScratchPercent(pct)
    if (pct >= 44) {
      triggerReveal()
    }
  }, [triggerReveal])

  const eraseAt = (x: number, y: number) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { willReadFrequently: true })
    if (!canvas || !ctx) return

    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 42

    const prev = lastPosRef.current
    ctx.beginPath()
    if (prev) {
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(x, y)
      ctx.stroke()
    } else {
      ctx.arc(x, y, 21, 0, Math.PI * 2)
      ctx.fill()
    }

    lastPosRef.current = { x, y }
    playFoilScratchTick()
  }

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    }
  }

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return
    e.currentTarget.setPointerCapture(e.pointerId)
    isScratchingRef.current = true
    lastPosRef.current = null
    const pt = getCoords(e)
    eraseAt(pt.x, pt.y)
    strokeCountRef.current += 1
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isScratchingRef.current || isRevealed) return
    const pt = getCoords(e)
    eraseAt(pt.x, pt.y)
    strokeCountRef.current += 1
    if (strokeCountRef.current % 7 === 0) {
      measureClearedRatio()
    }
  }

  const handlePointerUp = () => {
    if (!isScratchingRef.current) return
    isScratchingRef.current = false
    lastPosRef.current = null
    measureClearedRatio()
  }

  const handleReset = () => {
    strokeCountRef.current = 0
    setScratchPercent(0)
    setIsRevealed(false)
  }

  return (
    <section
      aria-label="Thẻ cào nhũ vàng mở lời nhắn bí mật"
      className="relative bg-alabaster px-6 py-14 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          SECRET NOTE · BÍ MẬT NHỎ
        </p>
        <h2 className="mt-1.5 font-serif text-[26px] leading-snug font-light text-ink">
          Một món quà chữ dành cho{' '}
          <span className="italic text-champagne">{guestName}</span>
        </h2>
      </motion.header>

      {/* Interactive Scratch Foil Container */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative mx-auto mt-6 overflow-hidden rounded-[12px] border border-champagne/35 bg-canvas shadow-[0_18px_38px_-18px_rgba(26,27,30,0.18)]"
      >
        {/* Revealed Personal Letterpress Card underneath */}
        <div className="relative flex min-h-[196px] flex-col items-center justify-center px-6 py-6 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[8px] border border-champagne/25"
          />

          <span className="inline-flex items-center gap-1.5 font-geo text-[9px] font-medium tracking-[0.24em] text-accent-wine uppercase">
            <Sparkles className="h-3 w-3" strokeWidth={1.7} />
            <span>HẸN GẶP {INVITATION_INFO.dateDots}</span>
          </span>

          <p className="mt-2.5 max-w-[290px] font-serif text-[16.5px] leading-[1.6] font-light italic text-ink">
            “Cảm ơn {guestName} đã là một mảnh ghép thật đáng quý trong bốn năm
            thanh xuân. Hôm đó nhớ giữ một nụ cười thật tươi để tụi mình chụp
            chung một bức ảnh để đời nhé!”
          </p>

          <p className="mt-3 font-geo text-[9.5px] font-medium tracking-[0.2em] text-champagne uppercase">
            — {INVITATION_INFO.graduateName}
          </p>
        </div>

        {/* Interactive Gold Foil Scratch Canvas Overlay */}
        <AnimatePresence>
          {!isRevealed && (
            <motion.canvas
              ref={canvasRef}
              aria-label="Lớp nhũ vàng có thể cào để xem lời nhắn bí mật"
              initial={{ opacity: 1 }}
              exit={{
                opacity: 0,
                scale: 1.04,
                transition: { duration: 0.55, ease: EASE_CINEMA },
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="absolute inset-0 z-10 h-full w-full cursor-grab touch-none active:cursor-grabbing"
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Subtle Progress / Quick Reveal / Replay Row */}
      <div className="mt-3.5 flex items-center justify-between px-1 text-[11.5px] font-light text-muted">
        {!isRevealed ? (
          <>
            <span className="tabular-nums">
              {scratchPercent > 0
                ? `Đã cào ${scratchPercent}% lớp nhũ vàng...`
                : 'Dùng ngón tay hoặc chuột chà nhẹ lên thẻ'}
            </span>
            <button
              type="button"
              onClick={triggerReveal}
              className="cursor-pointer font-medium text-champagne underline underline-offset-4 transition-colors hover:text-ink"
            >
              Mở nhanh
            </button>
          </>
        ) : (
          <>
            <span className="text-accent-wine">
              Lời nhắn bí mật đã được mở!
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-muted transition-colors hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
              <span>Cào lại</span>
            </button>
          </>
        )}
      </div>
    </section>
  )
}
