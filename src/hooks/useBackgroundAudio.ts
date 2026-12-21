import { useCallback, useEffect, useRef, useState } from 'react'
import { INVITATION_INFO } from '../data/invitation'
import { setFoleyEnabled } from '../utils/soundEffects'

export function useBackgroundAudio() {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = new Audio(INVITATION_INFO.audioSrc)
    audio.loop = true
    audio.preload = 'none'

    const handleError = () => {
      // Gracefully ignore missing /audio/bgm.mp3 so UI remains smooth without errors
    }

    audio.addEventListener('error', handleError)
    audioRef.current = audio

    return () => {
      audio.removeEventListener('error', handleError)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [])

  const startAudio = useCallback(async () => {
    setIsPlaying(true)
    setFoleyEnabled(true)
    const audio = audioRef.current
    if (!audio) return

    try {
      await audio.play()
    } catch {
      // Keep UI state & Web Audio tactile foley active smoothly even without bgm.mp3
    }
  }, [])

  const toggleAudio = useCallback(async () => {
    const next = !isPlaying
    setIsPlaying(next)
    setFoleyEnabled(next)

    const audio = audioRef.current
    if (!audio) return

    if (next) {
      try {
        await audio.play()
      } catch {
        // Absorb missing file / autoplay rejection silently
      }
    } else {
      audio.pause()
    }
  }, [isPlaying])

  return { isPlaying, startAudio, toggleAudio }
}
