import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Disc3,
  ListMusic,
  MicVocal,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AudioTrack } from '../data/invitation'
import type { AudioProgressSnapshot } from '../hooks/useBackgroundAudio'
import {
  findActiveLyricIndex,
  formatAudioTime,
  parseLyrics,
} from '../utils/lyrics'

interface VinylSoundtrackDrawerProps {
  isOpen: boolean
  isPlaying: boolean
  currentTrack: AudioTrack
  tracks: readonly AudioTrack[]
  onClose: () => void
  onTogglePlay: () => void
  onPrevTrack: () => void
  onNextTrack: () => void
  onShuffleTrack: () => void
  onSelectTrack: (trackId: string) => void
  onSeekTo: (seconds: number) => void
  subscribeProgress: (
    listener: (snapshot: AudioProgressSnapshot) => void,
  ) => () => void
}

type DrawerTab = 'playlist' | 'lyrics'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Modern Editorial Mini Vinyl Turntable & Synced Lyrics Drawer ("Soundtrack 4 Năm Thanh Xuân").
 * Subscribes to live playback progress only while open to avoid unnecessary page re-renders.
 */
export function VinylSoundtrackDrawer({
  isOpen,
  isPlaying,
  currentTrack,
  tracks,
  onClose,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onShuffleTrack,
  onSelectTrack,
  onSeekTo,
  subscribeProgress,
}: VinylSoundtrackDrawerProps) {
  const { config } = useInvitationConfig()
  const [activeTab, setActiveTab] = useState<DrawerTab>('playlist')
  const [progress, setProgress] = useState<AudioProgressSnapshot>({
    currentTime: 0,
    duration: 0,
  })
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null)
  const activeLineRef = useRef<HTMLButtonElement | null>(null)
  const userScrollingUntilRef = useRef<number>(0)

  // Subscribe to timeupdate only while the drawer is actually visible
  useEffect(() => {
    if (!isOpen) return
    return subscribeProgress((snapshot) => {
      setProgress(snapshot)
    })
  }, [isOpen, subscribeProgress])

  // Lock background scroll cleanly while the bottom sheet is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  const activeNote =
    config.trackNotes?.[currentTrack.id]?.trim() || currentTrack.moodNote
  const rawLyrics = config.trackLyrics?.[currentTrack.id] ?? ''
  const parsedLyrics = useMemo(() => parseLyrics(rawLyrics), [rawLyrics])

  const activeLyricIdx = useMemo(() => {
    if (parsedLyrics.mode !== 'synced') return -1
    return findActiveLyricIndex(parsedLyrics.lines, progress.currentTime)
  }, [parsedLyrics, progress.currentTime])

  // Smoothly keep the current synced lyric line centered unless the user is manually scrolling
  useEffect(() => {
    if (!isOpen || activeTab !== 'lyrics' || activeLyricIdx < 0) return
    if (Date.now() < userScrollingUntilRef.current) return
    const container = lyricsContainerRef.current
    const activeEl = activeLineRef.current
    if (!container || !activeEl) return

    const targetTop =
      activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    })
  }, [activeLyricIdx, activeTab, isOpen])

  const effectiveDuration = progress.duration > 0 ? progress.duration : 0
  const percent =
    effectiveDuration > 0
      ? Math.min(100, Math.max(0, (progress.currentTime / effectiveDuration) * 100))
      : 0

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Hộp đĩa than kỷ niệm và lời bài hát"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[3px] sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 52, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.36, ease: EASE_CINEMA }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[20px] bg-canvas text-ink shadow-2xl sm:rounded-[16px]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-ink/8 px-5 pt-5 pb-3.5">
              <div>
                <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
                  SOUNDTRACK · 4 NĂM THANH XUÂN
                </p>
                <h3 className="mt-0.5 font-serif text-[24px] leading-tight font-light text-ink">
                  Đĩa nhạc kỷ niệm
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp đĩa nhạc"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-alabaster text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6">
              {/* Matte-Obsidian Vinyl Turntable Deck */}
              <div className="card-sheen relative overflow-hidden rounded-[14px] bg-obsidian px-5 pt-5 pb-4 text-white shadow-[0_18px_36px_-14px_rgba(26,27,30,0.55)]">
                {/* Ambient champagne glow behind platter */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-champagne/18 blur-2xl"
                />

                {/* Platter + Pivoting Champagne Tonearm */}
                <div className="relative mx-auto flex h-[146px] w-[196px] items-center justify-center">
                  {/* Outer platter shadow ring */}
                  <div className="relative flex h-[134px] w-[134px] items-center justify-center rounded-full border border-champagne/30 bg-[#121316] shadow-[0_12px_28px_rgba(0,0,0,0.65)]">
                    {/* Rotating Vinyl Disc (freezes cleanly at current angle when paused) */}
                    <div
                      className="animate-vinyl-spin relative flex h-[126px] w-[126px] items-center justify-center rounded-full"
                      style={{
                        animationPlayState: isPlaying ? 'running' : 'paused',
                        backgroundImage:
                          'repeating-radial-gradient(circle at center, #18191d 0px, #18191d 2.2px, #25272d 2.8px, #16171a 3.8px)',
                      }}
                    >
                      {/* Specular vinyl sheen wedges */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full"
                        style={{
                          background:
                            'conic-gradient(from 25deg, rgba(255,255,255,0.14) 0deg, transparent 42deg, transparent 150deg, rgba(232,217,191,0.12) 195deg, transparent 240deg, transparent 360deg)',
                        }}
                      />

                      {/* Inner champagne paper record label */}
                      <div className="relative flex h-[48px] w-[48px] flex-col items-center justify-center rounded-full border border-champagne-soft/65 bg-gradient-to-br from-[#C8A878] via-[#B89768] to-[#8E6F44] text-center shadow-inner">
                        <span className="font-geo text-[6.5px] font-semibold tracking-[0.16em] text-obsidian/85 uppercase">
                          CLASS 26
                        </span>
                        <span className="mt-1 h-[8px] w-[8px] rounded-full border border-champagne-soft/80 bg-obsidian shadow-inner" />
                      </div>
                    </div>
                  </div>

                  {/* Articulated Champagne Tonearm (pivots onto record while playing) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 right-2.5 h-[112px] w-[54px]"
                  >
                    {/* Pivot base mount */}
                    <div className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border border-champagne-soft/55 bg-[#2A2B30] shadow-md">
                      <div className="h-3 w-3 rounded-full bg-gradient-to-br from-champagne-soft to-champagne" />
                    </div>

                    {/* Rotating arm */}
                    <motion.svg
                      viewBox="0 0 60 112"
                      initial={false}
                      animate={{ rotate: isPlaying ? 20 : -3 }}
                      transition={{
                        type: 'spring',
                        stiffness: 110,
                        damping: 16,
                      }}
                      style={{ transformOrigin: '42px 18px' }}
                      className="absolute inset-0 h-full w-full overflow-visible"
                    >
                      <path
                        d="M 42 18 L 39 74 L 28 91"
                        fill="none"
                        stroke="#E8D9BF"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Cartridge headshell */}
                      <rect
                        x="21"
                        y="87"
                        width="11"
                        height="16"
                        rx="2.5"
                        transform="rotate(30 26.5 95)"
                        fill="#B89768"
                        stroke="#E8D9BF"
                        strokeWidth="1"
                      />
                    </motion.svg>
                  </div>
                </div>

                {/* Now Playing Title & Youth Mood Note */}
                <div className="mt-2.5 text-center">
                  <p className="font-serif text-[23px] leading-snug font-light italic text-white">
                    {currentTrack.title}
                  </p>
                  <p className="mx-auto mt-1 max-w-[310px] text-[11.5px] leading-relaxed font-light text-champagne-soft/85">
                    “{activeNote}”
                  </p>
                </div>

                {/* Interactive Progress Scrubber */}
                <div className="mt-4">
                  <div className="relative flex h-5 items-center">
                    <div className="h-[4px] w-full overflow-hidden rounded-full bg-white/18">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-champagne to-champagne-soft transition-[width] duration-150"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-soft shadow-[0_0_8px_rgba(232,217,191,0.7)]"
                      style={{ left: `${percent}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={effectiveDuration || 100}
                      step={0.5}
                      value={Math.min(
                        progress.currentTime,
                        effectiveDuration || 100,
                      )}
                      disabled={effectiveDuration <= 0}
                      onChange={(e) => onSeekTo(Number(e.target.value))}
                      aria-label="Tua thời gian bài hát"
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>
                  <div className="mt-0.5 flex items-center justify-between font-geo text-[10px] font-medium text-white/60 tabular-nums">
                    <span>{formatAudioTime(progress.currentTime)}</span>
                    <span>
                      {effectiveDuration > 0
                        ? formatAudioTime(effectiveDuration)
                        : currentTrack.durationLabel}
                    </span>
                  </div>
                </div>

                {/* Transport Controls */}
                <div className="mt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={onShuffleTrack}
                    aria-label="Phát ngẫu nhiên một bài khác"
                    title="Chọn ngẫu nhiên"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-champagne-soft active:scale-92"
                  >
                    <Shuffle className="h-4 w-4" strokeWidth={1.7} />
                  </button>

                  <button
                    type="button"
                    onClick={onPrevTrack}
                    aria-label="Bài trước"
                    title="Bài trước"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/12 active:scale-92"
                  >
                    <SkipBack className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-champagne-soft text-obsidian shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-transform hover:scale-105 active:scale-95"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-obsidian" strokeWidth={1.8} />
                    ) : (
                      <Play
                        className="ml-0.5 h-5 w-5 fill-obsidian"
                        strokeWidth={1.8}
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onNextTrack}
                    aria-label="Bài tiếp theo"
                    title="Bài tiếp theo"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/12 active:scale-92"
                  >
                    <SkipForward className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab((prev) =>
                        prev === 'lyrics' ? 'playlist' : 'lyrics',
                      )
                    }
                    aria-label="Chuyển xem lời bài hát"
                    title="Lời bài hát"
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors active:scale-92 ${
                      activeTab === 'lyrics'
                        ? 'bg-champagne/25 text-champagne-soft'
                        : 'text-white/70 hover:bg-white/10 hover:text-champagne-soft'
                    }`}
                  >
                    <MicVocal className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </div>

              {/* Editorial Segmented Switch: Playlist vs Lyrics */}
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-alabaster p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('playlist')}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-medium transition-all ${
                    activeTab === 'playlist'
                      ? 'bg-canvas text-ink shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <ListMusic className="h-3.5 w-3.5 text-champagne" strokeWidth={1.8} />
                  <span>Danh sách ({tracks.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lyrics')}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-medium transition-all ${
                    activeTab === 'lyrics'
                      ? 'bg-canvas text-ink shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <MicVocal className="h-3.5 w-3.5 text-champagne" strokeWidth={1.8} />
                  <span>Lời bài hát</span>
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'playlist' ? (
                <ul className="mt-3 divide-y divide-ink/8 overflow-hidden rounded-[12px] border border-ink/8 bg-alabaster/55">
                  {tracks.map((track, idx) => {
                    const isActive = track.id === currentTrack.id
                    const note =
                      config.trackNotes?.[track.id]?.trim() || track.moodNote
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => onSelectTrack(track.id)}
                          className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                            isActive
                              ? 'bg-champagne-soft/30'
                              : 'hover:bg-canvas/85'
                          }`}
                        >
                          <div className="flex w-6 shrink-0 items-center justify-center">
                            {isActive && isPlaying ? (
                              <div
                                aria-label="Đang phát"
                                className="flex h-3.5 items-end gap-[2px]"
                              >
                                <span
                                  className="animate-eq-bar h-full w-[2.5px] rounded-full bg-champagne"
                                  style={{ animationDelay: '0ms' }}
                                />
                                <span
                                  className="animate-eq-bar h-full w-[2.5px] rounded-full bg-champagne"
                                  style={{ animationDelay: '240ms' }}
                                />
                                <span
                                  className="animate-eq-bar h-full w-[2.5px] rounded-full bg-champagne"
                                  style={{ animationDelay: '120ms' }}
                                />
                              </div>
                            ) : (
                              <span
                                className={`font-geo text-[11px] font-medium tabular-nums ${
                                  isActive ? 'text-champagne' : 'text-muted/75'
                                }`}
                              >
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-[13.5px] ${
                                isActive
                                  ? 'font-semibold text-ink'
                                  : 'font-medium text-ink/90'
                              }`}
                            >
                              {track.title}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] font-light text-muted">
                              {note}
                            </p>
                          </div>

                          <span className="shrink-0 font-geo text-[10.5px] font-normal text-muted/80 tabular-nums">
                            {track.durationLabel}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                /* Lyrics Panel (supports both timestamped synced lyrics & plain verses) */
                <div
                  ref={lyricsContainerRef}
                  onWheel={() => {
                    userScrollingUntilRef.current = Date.now() + 4500
                  }}
                  onTouchStart={() => {
                    userScrollingUntilRef.current = Date.now() + 4500
                  }}
                  className="mt-3 max-h-[250px] overflow-y-auto rounded-[12px] border border-ink/8 bg-alabaster/65 px-5 py-5 text-center"
                >
                  {parsedLyrics.mode === 'synced' ? (
                    <div className="space-y-3 py-4">
                      {parsedLyrics.lines.map((line, idx) => {
                        const isCurrent = idx === activeLyricIdx
                        const isPast =
                          activeLyricIdx >= 0 && idx < activeLyricIdx
                        return (
                          <button
                            key={`${line.timeSec}-${idx}`}
                            ref={isCurrent ? activeLineRef : undefined}
                            type="button"
                            onClick={() => {
                              if (line.timeSec !== null) {
                                onSeekTo(line.timeSec)
                                if (!isPlaying) onTogglePlay()
                              }
                            }}
                            className={`block w-full cursor-pointer rounded-[8px] px-2 py-1 text-center transition-all duration-300 ${
                              isCurrent
                                ? 'scale-[1.03] font-serif text-[17.5px] leading-snug font-normal text-ink'
                                : isPast
                                  ? 'text-[13px] leading-relaxed font-light text-muted/60 hover:text-ink/80'
                                  : 'text-[13.5px] leading-relaxed font-light text-muted/85 hover:text-ink'
                            }`}
                          >
                            {isCurrent && (
                              <span
                                aria-hidden="true"
                                className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-champagne"
                              />
                            )}
                            {line.text}
                          </button>
                        )
                      })}
                    </div>
                  ) : parsedLyrics.mode === 'plain' ? (
                    <div className="space-y-2.5 py-1">
                      {parsedLyrics.lines.map((line, idx) => (
                        <p
                          key={idx}
                          className="font-serif text-[15.5px] leading-[1.75] font-light text-ink/90"
                        >
                          {line.text}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <Disc3
                        className="h-7 w-7 text-champagne/70"
                        strokeWidth={1.4}
                      />
                      <p className="mt-3 font-serif text-[18px] leading-snug font-light italic text-ink">
                        “{activeNote}”
                      </p>
                      <p className="mt-2 max-w-[260px] text-[12px] leading-relaxed font-light text-muted">
                        Lời bài hát của bản này đang được cập nhật — cùng thả
                        hồn theo giai điệu thanh xuân nhé.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
