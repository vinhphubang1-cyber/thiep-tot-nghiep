import { useCallback, useEffect, useRef, useState } from 'react'
import { BACKGROUND_PLAYLIST, type AudioTrack } from '../data/invitation'
import { setFoleyEnabled } from '../utils/soundEffects'

const LAST_TRACK_STORAGE_KEY = 'thiep_last_audio_track_v1'

function randomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  ) {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    return buf[0] % maxExclusive
  }
  return Math.floor(Math.random() * maxExclusive)
}

function buildShuffledPlaylist(avoidFirstId?: string): AudioTrack[] {
  const list = [...BACKGROUND_PLAYLIST]
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1)
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
  if (avoidFirstId && list.length > 1 && list[0].id === avoidFirstId) {
    const swapIdx = 1 + randomIndex(list.length - 1)
    const tmp = list[0]
    list[0] = list[swapIdx]
    list[swapIdx] = tmp
  }
  return list
}

function readLastTrackId(): string | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    return window.sessionStorage.getItem(LAST_TRACK_STORAGE_KEY) || undefined
  } catch {
    return undefined
  }
}

function saveLastTrackId(id: string): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(LAST_TRACK_STORAGE_KEY, id)
  } catch {
    // Ignore storage restrictions
  }
}

export function useBackgroundAudio() {
  const queueRef = useRef<AudioTrack[] | null>(null)
  if (!queueRef.current) {
    queueRef.current = buildShuffledPlaylist(readLastTrackId())
  }
  const queueIndexRef = useRef<number>(0)
  const consecutiveErrorsRef = useRef<number>(0)
  const isPlayingRef = useRef<boolean>(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<AudioTrack>(
    () => queueRef.current![0],
  )

  const advanceToNextTrack = useCallback((shouldPlay: boolean) => {
    const audio = audioRef.current
    const currentQueue = queueRef.current ?? buildShuffledPlaylist()
    const currentId = currentQueue[queueIndexRef.current]?.id

    let nextIdx = queueIndexRef.current + 1
    let nextQueue = currentQueue
    if (nextIdx >= currentQueue.length) {
      nextQueue = buildShuffledPlaylist(currentId)
      queueRef.current = nextQueue
      nextIdx = 0
    }

    queueIndexRef.current = nextIdx
    const nextTrack = nextQueue[nextIdx]
    setCurrentTrack(nextTrack)
    saveLastTrackId(nextTrack.id)

    if (!audio) return
    audio.src = nextTrack.src
    audio.currentTime = 0
    audio.load()

    if (shouldPlay) {
      isPlayingRef.current = true
      setIsPlaying(true)
      setFoleyEnabled(true)
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Absorb autoplay restriction gracefully
        })
      }
    }
  }, [])

  useEffect(() => {
    const initialTrack = queueRef.current![queueIndexRef.current]
    const audio = new Audio(initialTrack.src)
    audio.preload = 'metadata'
    audio.loop = BACKGROUND_PLAYLIST.length <= 1
    audio.setAttribute('playsinline', 'true')
    audioRef.current = audio

    const handlePlaying = () => {
      consecutiveErrorsRef.current = 0
    }

    const handleEnded = () => {
      if (!isPlayingRef.current) return
      advanceToNextTrack(true)
    }

    const handleError = () => {
      if (!isPlayingRef.current) return
      consecutiveErrorsRef.current += 1
      if (consecutiveErrorsRef.current < BACKGROUND_PLAYLIST.length) {
        advanceToNextTrack(true)
      }
    }

    audio.addEventListener('playing', handlePlaying)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('playing', handlePlaying)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }, [advanceToNextTrack])

  const startAudio = useCallback(() => {
    isPlayingRef.current = true
    setIsPlaying(true)
    setFoleyEnabled(true)

    const current = queueRef.current?.[queueIndexRef.current]
    if (current) {
      saveLastTrackId(current.id)
    }

    const audio = audioRef.current
    if (!audio) return

    // Invoke play() synchronously inside user gesture for iOS Safari & Zalo WKWebView
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Keep UI responsive if browser temporarily blocks audio
      })
    }
  }, [])

  const toggleAudio = useCallback(() => {
    const next = !isPlayingRef.current
    isPlayingRef.current = next
    setIsPlaying(next)
    setFoleyEnabled(next)

    const audio = audioRef.current
    if (!audio) return

    if (next) {
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Absorb playback restriction silently
        })
      }
    } else {
      audio.pause()
    }
  }, [])

  const nextTrack = useCallback(() => {
    advanceToNextTrack(true)
  }, [advanceToNextTrack])

  return { isPlaying, currentTrack, startAudio, toggleAudio, nextTrack }
}
