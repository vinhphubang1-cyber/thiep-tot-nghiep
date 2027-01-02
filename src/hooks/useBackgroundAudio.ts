import { useCallback, useEffect, useRef, useState } from 'react'
import { BACKGROUND_PLAYLIST, type AudioTrack } from '../data/invitation'
import { setFoleyEnabled } from '../utils/soundEffects'

const LAST_TRACK_STORAGE_KEY = 'thiep_last_audio_track_v1'

export interface AudioProgressSnapshot {
  currentTime: number
  duration: number
}

type ProgressListener = (snapshot: AudioProgressSnapshot) => void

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
  /** Tracks whether the user intends music to be playing (preserved across background auto-pause). */
  const desiredPlayingRef = useRef<boolean>(false)
  /** True when playback was automatically paused because the user left/minimized the page. */
  const pausedByBackgroundRef = useRef<boolean>(false)
  /** True when returning from background required a fresh user gesture on iOS/WebView to resume. */
  const pendingResumeGestureRef = useRef<boolean>(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const progressListenersRef = useRef<Set<ProgressListener>>(new Set())
  const progressRef = useRef<AudioProgressSnapshot>({
    currentTime: 0,
    duration: 0,
  })

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<AudioTrack>(
    () => queueRef.current![0],
  )

  const emitProgress = useCallback((currentTime: number, duration: number) => {
    const safeTime = Number.isFinite(currentTime) && currentTime >= 0 ? currentTime : 0
    const safeDur = Number.isFinite(duration) && duration > 0 ? duration : 0
    progressRef.current = { currentTime: safeTime, duration: safeDur }
    progressListenersRef.current.forEach((listener) => {
      listener(progressRef.current)
    })
  }, [])

  const loadAndPlayTrack = useCallback(
    (track: AudioTrack, shouldPlay: boolean) => {
      setCurrentTrack(track)
      saveLastTrackId(track.id)
      emitProgress(0, 0)

      const audio = audioRef.current
      if (!audio) return
      audio.src = track.src
      audio.currentTime = 0
      audio.load()

      if (shouldPlay) {
        desiredPlayingRef.current = true
        pausedByBackgroundRef.current = false
        pendingResumeGestureRef.current = false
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
    },
    [emitProgress],
  )

  const advanceToNextTrack = useCallback(
    (shouldPlay: boolean) => {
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
      loadAndPlayTrack(nextQueue[nextIdx], shouldPlay)
    },
    [loadAndPlayTrack],
  )

  useEffect(() => {
    const initialTrack = queueRef.current![queueIndexRef.current]
    const audio = new Audio(initialTrack.src)
    audio.preload = 'metadata'
    audio.loop = BACKGROUND_PLAYLIST.length <= 1
    audio.setAttribute('playsinline', 'true')
    audioRef.current = audio

    const syncProgress = () => {
      emitProgress(audio.currentTime, audio.duration)
    }

    const handlePlaying = () => {
      consecutiveErrorsRef.current = 0
      pausedByBackgroundRef.current = false
      pendingResumeGestureRef.current = false
      isPlayingRef.current = true
      setIsPlaying(true)
      syncProgress()
    }

    const handleEnded = () => {
      if (
        !desiredPlayingRef.current ||
        pausedByBackgroundRef.current ||
        (typeof document !== 'undefined' && document.hidden)
      ) {
        return
      }
      advanceToNextTrack(true)
    }

    const handleError = () => {
      if (!desiredPlayingRef.current || pausedByBackgroundRef.current) return
      consecutiveErrorsRef.current += 1
      if (consecutiveErrorsRef.current < BACKGROUND_PLAYLIST.length) {
        advanceToNextTrack(true)
      }
    }

    const pauseForBackground = () => {
      if (!desiredPlayingRef.current && audio.paused) return
      if (desiredPlayingRef.current) {
        pausedByBackgroundRef.current = true
      }
      pendingResumeGestureRef.current = false
      isPlayingRef.current = false
      setIsPlaying(false)
      audio.pause()
    }

    const resumeFromBackground = () => {
      if (typeof document !== 'undefined' && document.hidden) return
      if (!desiredPlayingRef.current) return
      if (!pausedByBackgroundRef.current && !pendingResumeGestureRef.current && !audio.paused) {
        return
      }

      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            pausedByBackgroundRef.current = false
            pendingResumeGestureRef.current = false
            isPlayingRef.current = true
            setIsPlaying(true)
            setFoleyEnabled(true)
          })
          .catch(() => {
            // Some iOS Safari / WebView sessions require a fresh tap after long background lock
            pausedByBackgroundRef.current = true
            pendingResumeGestureRef.current = true
            isPlayingRef.current = false
            setIsPlaying(false)
          })
      } else {
        pausedByBackgroundRef.current = false
        pendingResumeGestureRef.current = false
        isPlayingRef.current = true
        setIsPlaying(true)
        setFoleyEnabled(true)
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState !== 'visible') {
        pauseForBackground()
      } else {
        resumeFromBackground()
      }
    }

    const handlePageHide = () => {
      pauseForBackground()
    }

    const handlePageShow = () => {
      resumeFromBackground()
    }

    const isMobileTouch =
      typeof navigator !== 'undefined' &&
      (/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

    const handleWindowBlur = () => {
      // On mobile browsers & Zalo/Messenger WebViews, blur fires reliably on app switch / lock / close
      if (isMobileTouch) {
        pauseForBackground()
      }
    }

    const handleWindowFocus = () => {
      if (isMobileTouch) {
        resumeFromBackground()
      }
    }

    const handleReturnGesture = (event: Event) => {
      if (!pendingResumeGestureRef.current || !desiredPlayingRef.current) return
      if (event.type === 'pointerdown' || event.type === 'touchstart') {
        const target = event.target as HTMLElement | null
        if (target?.closest('button')) return
      }
      resumeFromBackground()
    }

    audio.addEventListener('playing', handlePlaying)
    audio.addEventListener('loadedmetadata', syncProgress)
    audio.addEventListener('durationchange', syncProgress)
    audio.addEventListener('timeupdate', syncProgress)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('freeze', handlePageHide)
    document.addEventListener('resume', handlePageShow)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('beforeunload', handlePageHide)
    window.addEventListener('pageshow', handlePageShow)
    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('focus', handleWindowFocus)
    window.addEventListener('pointerdown', handleReturnGesture, { passive: true })
    window.addEventListener('touchstart', handleReturnGesture, { passive: true })
    window.addEventListener('click', handleReturnGesture)
    window.addEventListener('keydown', handleReturnGesture)

    return () => {
      audio.removeEventListener('playing', handlePlaying)
      audio.removeEventListener('loadedmetadata', syncProgress)
      audio.removeEventListener('durationchange', syncProgress)
      audio.removeEventListener('timeupdate', syncProgress)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)

      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('freeze', handlePageHide)
      document.removeEventListener('resume', handlePageShow)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('beforeunload', handlePageHide)
      window.removeEventListener('pageshow', handlePageShow)
      window.removeEventListener('blur', handleWindowBlur)
      window.removeEventListener('focus', handleWindowFocus)
      window.removeEventListener('pointerdown', handleReturnGesture)
      window.removeEventListener('touchstart', handleReturnGesture)
      window.removeEventListener('click', handleReturnGesture)
      window.removeEventListener('keydown', handleReturnGesture)

      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }, [advanceToNextTrack, emitProgress])

  const startAudio = useCallback(() => {
    desiredPlayingRef.current = true
    pausedByBackgroundRef.current = false
    pendingResumeGestureRef.current = false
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
    desiredPlayingRef.current = next
    pausedByBackgroundRef.current = false
    pendingResumeGestureRef.current = false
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

  const prevTrack = useCallback(() => {
    const audio = audioRef.current
    // Standard Apple Music / Spotify behavior: restart if > 3s in
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      emitProgress(0, audio.duration)
      return
    }
    const currentQueue = queueRef.current ?? buildShuffledPlaylist()
    const prevIdx =
      (queueIndexRef.current - 1 + currentQueue.length) % currentQueue.length
    queueIndexRef.current = prevIdx
    loadAndPlayTrack(currentQueue[prevIdx], true)
  }, [emitProgress, loadAndPlayTrack])

  const selectTrack = useCallback(
    (trackId: string) => {
      const target = BACKGROUND_PLAYLIST.find((t) => t.id === trackId)
      if (!target) return

      const currentQueue = queueRef.current ?? buildShuffledPlaylist()
      const idx = currentQueue.findIndex((t) => t.id === trackId)
      if (idx >= 0) {
        queueIndexRef.current = idx
      } else {
        const fresh = buildShuffledPlaylist()
        const freshIdx = fresh.findIndex((t) => t.id === trackId)
        queueRef.current = fresh
        queueIndexRef.current = Math.max(0, freshIdx)
      }

      loadAndPlayTrack(target, true)
    },
    [loadAndPlayTrack],
  )

  const shuffleTrack = useCallback(() => {
    const currentId = queueRef.current?.[queueIndexRef.current]?.id
    const fresh = buildShuffledPlaylist(currentId)
    queueRef.current = fresh
    queueIndexRef.current = 0
    loadAndPlayTrack(fresh[0], true)
  }, [loadAndPlayTrack])

  const seekTo = useCallback(
    (timeSec: number) => {
      const audio = audioRef.current
      if (!audio) return
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0
      const clamped =
        duration > 0
          ? Math.max(0, Math.min(duration, timeSec))
          : Math.max(0, timeSec)
      audio.currentTime = clamped
      emitProgress(clamped, duration)
    },
    [emitProgress],
  )

  const subscribeProgress = useCallback((listener: ProgressListener) => {
    progressListenersRef.current.add(listener)
    listener(progressRef.current)
    return () => {
      progressListenersRef.current.delete(listener)
    }
  }, [])

  const getProgress = useCallback(() => progressRef.current, [])

  return {
    isPlaying,
    currentTrack,
    tracks: BACKGROUND_PLAYLIST,
    startAudio,
    toggleAudio,
    nextTrack,
    prevTrack,
    selectTrack,
    shuffleTrack,
    seekTo,
    subscribeProgress,
    getProgress,
  }
}
