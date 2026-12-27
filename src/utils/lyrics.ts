export interface LyricLine {
  /** Timestamp in seconds if parsed from LRC `[mm:ss]` / `[mm:ss.xx]`, otherwise null */
  timeSec: number | null
  text: string
}

export interface ParsedLyrics {
  mode: 'synced' | 'plain' | 'empty'
  lines: LyricLine[]
}

const LRC_TAG_REGEX = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g

/**
 * Parses either timestamped LRC lyrics (`[00:12.50] Câu hát...`) or plain multi-line text.
 * Supports multiple timestamps on the same line (e.g. repeated chorus lines in standard .lrc files).
 */
export function parseLyrics(raw: string | undefined | null): ParsedLyrics {
  if (!raw || !raw.trim()) {
    return { mode: 'empty', lines: [] }
  }

  const rawLines = raw.split(/\r?\n/)
  const synced: LyricLine[] = []
  const plain: LyricLine[] = []

  for (const originalLine of rawLines) {
    const trimmed = originalLine.trim()
    if (!trimmed) continue

    // Skip LRC metadata tags such as [ar:...], [ti:...], [al:...], [by:...]
    if (/^\[(ti|ar|al|au|by|offset|re|ve):.*\]$/i.test(trimmed)) {
      continue
    }

    const timestamps: number[] = []
    LRC_TAG_REGEX.lastIndex = 0
    let match: RegExpExecArray | null = LRC_TAG_REGEX.exec(trimmed)
    while (match !== null) {
      const minutes = Number.parseInt(match[1], 10)
      const seconds = Number.parseInt(match[2], 10)
      const fracRaw = match[3] ?? '0'
      const fracSec =
        fracRaw.length === 1
          ? Number.parseInt(fracRaw, 10) / 10
          : fracRaw.length === 2
            ? Number.parseInt(fracRaw, 10) / 100
            : Number.parseInt(fracRaw, 10) / 1000
      if (Number.isFinite(minutes) && Number.isFinite(seconds)) {
        timestamps.push(minutes * 60 + seconds + fracSec)
      }
      match = LRC_TAG_REGEX.exec(trimmed)
    }

    const cleanText = trimmed.replace(LRC_TAG_REGEX, '').trim()

    if (timestamps.length > 0) {
      if (cleanText) {
        for (const t of timestamps) {
          synced.push({ timeSec: t, text: cleanText })
        }
      }
    } else if (cleanText) {
      plain.push({ timeSec: null, text: cleanText })
    }
  }

  if (synced.length > 0) {
    synced.sort((a, b) => (a.timeSec ?? 0) - (b.timeSec ?? 0))
    return { mode: 'synced', lines: synced }
  }

  if (plain.length > 0) {
    return { mode: 'plain', lines: plain }
  }

  return { mode: 'empty', lines: [] }
}

/** Finds the currently active synced lyric line index for a given playback time in seconds */
export function findActiveLyricIndex(
  lines: LyricLine[],
  currentTimeSec: number,
): number {
  if (lines.length === 0) return -1
  let activeIdx = -1
  const adjustedTime = currentTimeSec + 0.15
  for (let i = 0; i < lines.length; i += 1) {
    const t = lines[i].timeSec
    if (t !== null && t <= adjustedTime) {
      activeIdx = i
    } else if (t !== null && t > adjustedTime) {
      break
    }
  }
  return activeIdx
}

/** Formats seconds cleanly as MM:SS for audio scrubber displays */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/** Formats seconds as an LRC tag `[mm:ss]` for host timestamp insertion */
export function formatLrcTimestamp(seconds: number): string {
  return `[${formatAudioTime(seconds)}]`
}
