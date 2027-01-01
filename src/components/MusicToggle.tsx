import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Disc3, Music, Pause, Play, VolumeX } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'

interface MusicToggleProps {
  isPlaying: boolean
  trackTitle?: string
  onToggle: () => void
  onOpenPlayer?: () => void
  pauseAutoScrollExternal?: boolean
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Top-right floating studio controls:
 * 1) Signature circular Music button with expanding ping ring + clickable sliding song title toast.
 * 2) Vinyl Disc button opening the Mini Vinyl Turntable & Lyrics drawer.
 * 3) Auto-scroll Cinema Mode toggle that glides smoothly down and yields immediately to user touch/wheel.
 */
export function MusicToggle({
  isPlaying,
  trackTitle,
  onToggle,
  onOpenPlayer,
  pauseAutoScrollExternal = false,
}: MusicToggleProps) {
  const { config } = useInvitationConfig()
  const [showSongToast, setShowSongToast] = useState(true)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false)
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)
  const carryPxRef = useRef<number>(0)

  const displayTitle = trackTitle?.trim() || config.audioTitle

  // Show the song title pill for 3.6 seconds on entry and whenever track changes or resumes
  useEffect(() => {
    if (!isPlaying) {
      setShowSongToast(false)
      return
    }
    setShowSongToast(true)
    const timer = window.setTimeout(() => {
      setShowSongToast(false)
    }, 3600)
    return () => window.clearTimeout(timer)
  }, [displayTitle, isPlaying])

  // Pause auto-scroll automatically when a modal opens
  useEffect(() => {
    if (pauseAutoScrollExternal && isAutoScrolling) {
      setIsAutoScrolling(false)
    }
  }, [pauseAutoScrollExternal, isAutoScrolling])

  // Smooth cinema auto-scroll loop (~56px/sec), cancels immediately on user wheel/touch
  useEffect(() => {
    if (!isAutoScrolling) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      lastTimeRef.current = null
      carryPxRef.current = 0
      return
    }

    const stopOnUserInteraction = () => {
      setIsAutoScrolling(false)
    }

    window.addEventListener('wheel', stopOnUserInteraction, { passive: true })
    window.addEventListener('touchstart', stopOnUserInteraction, { passive: true })

    const step = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp
      }
      const dtSec = Math.min(0.1, (timestamp - lastTimeRef.current) / 1000)
      lastTimeRef.current = timestamp

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY >= maxScroll - 2) {
        setIsAutoScrolling(false)
        return
      }

      carryPxRef.current += 56 * dtSec
      const wholePx = Math.floor(carryPxRef.current)
      if (wholePx >= 1) {
        carryPxRef.current -= wholePx
        window.scrollBy({ top: wholePx, behavior: 'auto' })
      }
      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      window.removeEventListener('wheel', stopOnUserInteraction)
      window.removeEventListener('touchstart', stopOnUserInteraction)
    }
  }, [isAutoScrolling])

  return (
    <div
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
      className="fixed right-4 z-40 flex flex-col items-end gap-2.5 sm:right-[max(1rem,calc(50%-215px+1rem))]"
    >
      {/* Music button + clickable sliding song title pill */}
      <div className="relative flex items-center justify-end">
        <AnimatePresence mode="wait">
          {showSongToast && isPlaying && (
            <motion.button
              key={displayTitle}
              type="button"
              onClick={onOpenPlayer}
              initial={{ opacity: 0, x: 16, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 14, scale: 0.96 }}
              transition={{ duration: 0.45, ease: EASE_CINEMA }}
              className="mr-2 max-w-[230px] cursor-pointer truncate rounded-full border border-white/30 bg-obsidian/78 px-3.5 py-1.5 text-[11px] font-light text-white/95 shadow-md backdrop-blur-md transition-colors hover:border-champagne-soft/65"
            >
              <span className="text-champagne-soft">Đang phát</span> ·{' '}
              {displayTitle}
            </motion.button>
          )}
        </AnimatePresence>

        <div className="relative flex items-center justify-center">
          {/* Gentle outward champagne ping ring when audio is active */}
          {isPlaying && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-champagne-soft/70"
              initial={{ scale: 1, opacity: 0.55 }}
              animate={{ scale: 1.48, opacity: 0 }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          )}

          <button
            type="button"
            onClick={onToggle}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-obsidian/78 text-white shadow-[0_6px_20px_rgba(0,0,0,0.22)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
          >
            <motion.span
              animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
              transition={
                isPlaying
                  ? { duration: 5.5, repeat: Infinity, ease: 'linear' }
                  : { duration: 0.3 }
              }
              className="flex items-center justify-center"
            >
              {isPlaying ? (
                <Music
                  className="h-4 w-4 text-champagne-soft"
                  strokeWidth={1.8}
                />
              ) : (
                <VolumeX className="h-4 w-4 text-white/75" strokeWidth={1.7} />
              )}
            </motion.span>
          </button>
        </div>
      </div>

      {/* Open Mini Vinyl Turntable & Lyrics Drawer */}
      {onOpenPlayer && (
        <button
          type="button"
          onClick={onOpenPlayer}
          aria-label="Mở hộp đĩa than, danh sách 7 bài nhạc và lời bài hát"
          title="Đĩa nhạc & Lời bài hát"
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-[0_6px_18px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
            isPlaying
              ? 'border-champagne-soft/55 bg-obsidian/75 text-champagne-soft hover:bg-obsidian'
              : 'border-white/30 bg-obsidian/65 text-white/85 hover:bg-obsidian/80'
          }`}
        >
          <Disc3
            className="animate-vinyl-spin h-4 w-4"
            style={{
              animationPlayState: isPlaying ? 'running' : 'paused',
            }}
            strokeWidth={1.7}
          />
        </button>
      )}

      {/* Auto-Scroll Cinema Mode Toggle */}
      <button
        type="button"
        onClick={() => setIsAutoScrolling((prev) => !prev)}
        aria-pressed={isAutoScrolling}
        aria-label={
          isAutoScrolling ? 'Dừng tự động cuộn' : 'Bật chế độ tự động cuộn'
        }
        title={isAutoScrolling ? 'Dừng tự cuộn' : 'Tự động cuộn như phim'}
        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-[0_6px_18px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
          isAutoScrolling
            ? 'border-champagne-soft/70 bg-obsidian text-champagne-soft'
            : 'border-white/30 bg-obsidian/65 text-white/85 hover:bg-obsidian/80'
        }`}
      >
        {isAutoScrolling ? (
          <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={1.8} />
        )}
      </button>
    </div>
  )
}
