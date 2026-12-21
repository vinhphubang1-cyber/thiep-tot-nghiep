import { motion } from 'framer-motion'
import { Music, VolumeX } from 'lucide-react'

interface MusicToggleProps {
  isPlaying: boolean
  onToggle: () => void
}

/**
 * Signature CineLove-style floating circular audio control button.
 */
export function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      title={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      className="fixed top-4 right-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-obsidian/75 text-white shadow-[0_6px_20px_rgba(0,0,0,0.22)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95 sm:right-[max(1rem,calc(50%-215px+1rem))]"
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
          <Music className="h-4 w-4 text-champagne-soft" strokeWidth={1.8} />
        ) : (
          <VolumeX className="h-4 w-4 text-white/75" strokeWidth={1.7} />
        )}
      </motion.span>
    </button>
  )
}
