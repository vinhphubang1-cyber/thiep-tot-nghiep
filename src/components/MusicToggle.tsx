import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Music } from 'lucide-react'
import { INVITATION_INFO } from '../data/invitation'

const WAVE_BARS = [
  { id: 1, min: 4, max: 12, duration: 0.72, delay: 0 },
  { id: 2, min: 6, max: 15, duration: 0.58, delay: 0.14 },
  { id: 3, min: 4, max: 11, duration: 0.66, delay: 0.26 },
  { id: 4, min: 5, max: 13, duration: 0.78, delay: 0.08 },
]

export function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = new Audio(INVITATION_INFO.audioSrc)
    audio.loop = true
    audio.preload = 'none'

    // Gracefully absorb missing-audio errors so UI stays smooth without console noise
    const handleAudioError = () => {
      // File may not exist yet in public/audio/bgm.mp3; visual state still works smoothly
    }

    audio.addEventListener('error', handleAudioError)
    audioRef.current = audio

    return () => {
      audio.removeEventListener('error', handleAudioError)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [])

  const handleToggle = async () => {
    const nextState = !isPlaying
    setIsPlaying(nextState)

    const audio = audioRef.current
    if (!audio) return

    if (nextState) {
      try {
        await audio.play()
      } catch {
        // Keep playing animation active smoothly even if /audio/bgm.mp3 isn't uploaded yet
      }
    } else {
      audio.pause()
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Tắt nhạc nền Acoustic' : 'Bật nhạc nền Acoustic'}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className="group relative inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-antique-gold/50 bg-cream-paper/85 px-3.5 py-1.5 text-[11.5px] font-medium tracking-wide text-espresso shadow-[0_6px_18px_-8px_rgba(74,63,53,0.18)] backdrop-blur-sm transition-colors hover:border-antique-gold/80"
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
          isPlaying
            ? 'bg-antique-gold/20 text-antique-gold-deep'
            : 'bg-blush/55 text-espresso/75'
        }`}
      >
        <Music className="h-3 w-3" strokeWidth={1.75} />
      </span>

      <span className="whitespace-nowrap">
        {isPlaying
          ? INVITATION_INFO.musicLabelPlaying
          : INVITATION_INFO.musicLabelIdle}
      </span>

      {/* Animated equalizer bars when music is playing */}
      <span
        aria-hidden="true"
        className="flex h-3.5 w-4 items-end justify-between gap-[2px]"
      >
        {WAVE_BARS.map((bar) => (
          <motion.span
            key={bar.id}
            className={`w-[2px] rounded-full ${
              isPlaying ? 'bg-antique-gold' : 'bg-sage/55'
            }`}
            animate={
              isPlaying
                ? { height: [bar.min, bar.max, bar.min + 2, bar.max - 2, bar.min] }
                : { height: 4 }
            }
            transition={
              isPlaying
                ? {
                    duration: bar.duration,
                    delay: bar.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
                : { duration: 0.25 }
            }
          />
        ))}
      </span>
    </motion.button>
  )
}
