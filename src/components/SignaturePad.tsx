import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { PenTool, RotateCcw } from 'lucide-react'

interface SignaturePadProps {
  value: string
  onChange: (dataUrl: string) => void
}

interface Point {
  x: number
  y: number
  t: number
}

const LOGICAL_WIDTH = 360
const LOGICAL_HEIGHT = 108

/**
 * Silky-smooth fountain-pen Signature Pad using Pointer Events + quadratic Bezier
 * midpoint smoothing & subtle velocity-sensitive stroke thickness on a 2x Retina canvas.
 */
export function SignaturePad({ value, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<Point | null>(null)
  const lastMidRef = useRef<{ x: number; y: number } | null>(null)
  const [hasStroke, setHasStroke] = useState<boolean>(Boolean(value))

  // Initialize crisp 2x canvas and restore existing signature if present
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 2, 2)
    canvas.width = LOGICAL_WIDTH * dpr
    canvas.height = LOGICAL_HEIGHT * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#1E1F23'

    if (value) {
      const img = new Image()
      img.onload = () => {
        ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
        ctx.drawImage(img, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
      }
      img.src = value
      setHasStroke(true)
    } else {
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
      setHasStroke(false)
    }
  }, [value])

  const getRelativePoint = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
      t: performance.now(),
    }
  }

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture(e.pointerId)
    isDrawingRef.current = true
    const pt = getRelativePoint(e)
    lastPointRef.current = pt
    lastMidRef.current = { x: pt.x, y: pt.y }

    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#1E1F23'
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2)
      ctx.fill()
    }
    setHasStroke(true)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const prev = lastPointRef.current
    const prevMid = lastMidRef.current
    if (!canvas || !ctx || !prev || !prevMid) return

    const curr = getRelativePoint(e)
    const midX = (prev.x + curr.x) / 2
    const midY = (prev.y + curr.y) / 2

    const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y)
    const dt = Math.max(1, curr.t - prev.t)
    const velocity = dist / dt
    // Subtle fountain-pen feel: slower strokes slightly fuller, fast flicks crisp & fine
    const width = Math.max(1.4, Math.min(2.9, 2.75 - velocity * 1.05))

    ctx.strokeStyle = '#1E1F23'
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(prevMid.x, prevMid.y)
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY)
    ctx.stroke()

    lastPointRef.current = curr
    lastMidRef.current = { x: midX, y: midY }
  }

  const finishStroke = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    lastPointRef.current = null
    lastMidRef.current = null

    const canvas = canvasRef.current
    if (canvas) {
      onChange(canvas.toDataURL('image/png'))
    }
  }

  const handleClear = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
    }
    setHasStroke(false)
    onChange('')
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted">
          <PenTool className="h-3.5 w-3.5 text-champagne" strokeWidth={1.7} />
          <span>
            Ký tên lưu bút kỷ yếu{' '}
            <span className="font-light">(tùy chọn)</span>
          </span>
        </span>
        {hasStroke && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-accent-wine"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
            <span>Ký lại</span>
          </button>
        )}
      </div>

      <div className="relative mt-1.5 overflow-hidden rounded-[8px] border border-ink/15 bg-alabaster/70 transition-colors focus-within:border-champagne">
        {/* Subtle drafting baseline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 bottom-6 border-b border-dashed border-ink/15"
        />

        {!hasStroke && (
          <p
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-[15px] font-light italic text-muted/55 select-none"
          >
            Ký tên hoặc vẽ nhanh bằng tay tại đây...
          </p>
        )}

        <canvas
          ref={canvasRef}
          aria-label="Khung ký tên lưu bút bằng tay"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="block h-[108px] w-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  )
}
