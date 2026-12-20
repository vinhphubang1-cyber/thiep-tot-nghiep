import { motion } from 'framer-motion'
import { Disc3 } from 'lucide-react'

interface MusicToggleProps {
  isPlaying: boolean
  onToggle: () => void
}

const SOUND_BARS = [
  { id: 1, min: 3, max: 10, duration: 0.65, delay: 0 },
  { id: 2, min: 5, max: 12, duration: 0.54, delay: 0.14 },
  { id: 3, min: 3, max: 9, duration: 0.7, delay: 0.24 },
]

export function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      title={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      className="group inline-flex cursor-pointer items-center gap-1.5 border border-academic-navy/25 bg-transparent px-2 py-1 text-academic-navy transition-colors hover:border-academic-navy/60 hover:bg-academic-navy/[0.05] active:scale-95"
    >
      <motion.span
        className="inline-flex items-center justify-center"
        animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isPlaying
            ? { duration: 4.5, repeat: Infinity, ease: 'linear' }
            : { duration: 0.3 }
        }
      >
        <Disc3 className="h-3.5 w-3.5 text-academic-navy" strokeWidth={1.8} />
      </motion.span>

      <span
        aria-hidden="true"
        className="flex h-3 w-3 items-end justify-between gap-[1.5px]"
      >
        {SOUND_BARS.map((bar) => (
          <motion.span
            key={bar.id}
            className={`w-[1.75px] ${
              isPlaying ? 'bg-academic-navy' : 'bg-academic-navy/35'
            }`}
            animate={
              isPlaying
                ? { height: [bar.min, bar.max, bar.min + 1, bar.max - 2, bar.min] }
                : { height: 3 }
            }
            transition={
              isPlaying
                ? {
                    duration: bar.duration,
                    delay: bar.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
                : { duration: 0.2 }
            }
          />
        ))}
      </span>
    </button>
  )
}
