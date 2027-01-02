import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import QRCode from 'qrcode'
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Disc3,
  Download,
  ExternalLink,
  Eye,
  GripVertical,
  ImagePlus,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  BACKGROUND_PLAYLIST,
  type FilmFrame,
  type LookbookPhoto,
} from '../data/invitation'
import {
  buildGoogleMapsEmbedFromQuery,
  DEFAULT_INVITATION_CONFIG,
  DEFAULT_THANK_YOU_POLAROIDS,
  deriveDateFieldsFromLocalDatetime,
  isoToLocalDatetimeInput,
  type InvitationConfig,
} from '../lib/invitationConfig'
import {
  inferTimelineItemSession,
  type TimelineSessionTag,
} from '../utils/guestSession'
import { buildThankYouUrl } from '../utils/inviteLink'
import { formatLrcTimestamp, parseLyrics } from '../utils/lyrics'
import { saveImageForDevice } from '../utils/mobileActions'

interface HostContentEditorProps {
  hostToken: string
  onConfigSaved: () => void
  onPreviewAsGuest: () => void
}

function moveArrayItem<T>(items: T[], fromIdx: number, toIdx: number): T[] {
  if (
    fromIdx === toIdx ||
    fromIdx < 0 ||
    toIdx < 0 ||
    fromIdx >= items.length ||
    toIdx >= items.length
  ) {
    return items
  }
  const next = [...items]
  const [moved] = next.splice(fromIdx, 1)
  next.splice(toIdx, 0, moved)
  return next
}

interface StoryFrameReorderRowProps {
  frame: FilmFrame
  idx: number
  total: number
  onReplaceImage: (idx: number) => void
  onCaptionChange: (idx: number, caption: string) => void
  onMove: (fromIdx: number, toIdx: number) => void
  onDelete: (idx: number) => void
}

function StoryFrameReorderRow({
  frame,
  idx,
  total,
  onReplaceImage,
  onCaptionChange,
  onMove,
  onDelete,
}: StoryFrameReorderRowProps) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      as="div"
      value={frame}
      dragListener={false}
      dragControls={dragControls}
      layout="position"
      whileDrag={{
        scale: 1.015,
        boxShadow: '0 16px 34px -14px rgba(26,27,30,0.28)',
        zIndex: 30,
      }}
      className="relative flex items-center gap-1.5 rounded-[8px] border border-ink/8 bg-alabaster/70 p-2 select-none"
    >
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault()
          dragControls.start(e)
        }}
        title="Giữ và kéo để đổi thứ tự ảnh"
        aria-label={`Kéo để đổi thứ tự ảnh ${idx + 1}`}
        className="flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted/75 transition-colors hover:bg-canvas hover:text-ink active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onMove(idx, idx - 1)}
          disabled={idx === 0}
          title="Đưa ảnh lên trước"
          aria-label={`Đưa ảnh ${idx + 1} lên trước`}
          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted transition-colors hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onMove(idx, idx + 1)}
          disabled={idx === total - 1}
          title="Đưa ảnh xuống sau"
          aria-label={`Đưa ảnh ${idx + 1} xuống sau`}
          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted transition-colors hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onReplaceImage(idx)}
        title="Bấm để thay ảnh mới"
        className="group relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-[6px] border border-ink/12 bg-stage"
      >
        <img
          src={frame.src}
          alt={frame.alt}
          draggable={false}
          className="h-full w-full object-cover transition-opacity group-hover:opacity-75"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-[9px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          Đổi ảnh
        </span>
      </button>

      <span className="w-6 shrink-0 text-center font-serif text-[13px] italic text-champagne tabular-nums">
        {String(idx + 1).padStart(2, '0')}
      </span>

      <input
        type="text"
        aria-label={`Chú thích ảnh Our Story ${idx + 1}`}
        value={frame.caption}
        onChange={(e) => onCaptionChange(idx, e.target.value)}
        className="min-w-0 flex-1 select-text rounded-[8px] border border-ink/15 bg-canvas px-2.5 py-1.5 text-[12.5px] text-ink focus:border-champagne focus:outline-none"
      />

      {total > 3 && (
        <button
          type="button"
          onClick={() => onDelete(idx)}
          aria-label={`Xóa ảnh ${idx + 1}`}
          className="cursor-pointer p-1 text-muted hover:text-accent-wine"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </Reorder.Item>
  )
}

interface LookbookPhotoReorderRowProps {
  photo: LookbookPhoto
  idx: number
  total: number
  onCaptionChange: (idx: number, caption: string) => void
  onMove: (fromIdx: number, toIdx: number) => void
}

function LookbookPhotoReorderRow({
  photo,
  idx,
  total,
  onCaptionChange,
  onMove,
}: LookbookPhotoReorderRowProps) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      as="div"
      value={photo}
      dragListener={false}
      dragControls={dragControls}
      layout="position"
      whileDrag={{
        scale: 1.015,
        boxShadow: '0 16px 34px -14px rgba(26,27,30,0.28)',
        zIndex: 30,
      }}
      className="relative flex items-center gap-1.5 rounded-[8px] border border-ink/8 bg-alabaster/70 p-2 select-none"
    >
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault()
          dragControls.start(e)
        }}
        title="Giữ và kéo để đổi thứ tự ảnh"
        aria-label={`Kéo để đổi thứ tự ảnh Lookbook ${idx + 1}`}
        className="flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted/75 transition-colors hover:bg-canvas hover:text-ink active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onMove(idx, idx - 1)}
          disabled={idx === 0}
          title="Đưa ảnh lên trước"
          aria-label={`Đưa ảnh Lookbook ${idx + 1} lên trước`}
          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted transition-colors hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onMove(idx, idx + 1)}
          disabled={idx === total - 1}
          title="Đưa ảnh xuống sau"
          aria-label={`Đưa ảnh Lookbook ${idx + 1} xuống sau`}
          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted transition-colors hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[6px] border border-ink/12 bg-stage">
        <img
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      <span className="w-6 shrink-0 text-center font-serif text-[13px] italic text-champagne tabular-nums">
        {String(idx + 1).padStart(2, '0')}
      </span>

      <input
        type="text"
        aria-label={`Chú thích ảnh Lookbook ${idx + 1}`}
        value={photo.caption}
        onChange={(e) => onCaptionChange(idx, e.target.value)}
        className="min-w-0 flex-1 select-text rounded-[8px] border border-ink/15 bg-canvas px-2.5 py-1.5 text-[12.5px] text-ink focus:border-champagne focus:outline-none"
      />
    </Reorder.Item>
  )
}

const INPUT_CLASS =
  'mt-1 w-full rounded-[8px] border border-ink/15 bg-alabaster/70 px-3 py-2 text-[13px] text-ink focus:border-champagne focus:bg-canvas focus:outline-none'
const LABEL_CLASS = 'block text-[11.5px] font-medium text-muted'

/** Resizes uploaded transparent cutout portrait preserving full alpha transparency */
function compressCutoutPortrait(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Read error'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Image load error'))
      img.onload = () => {
        const maxW = 480
        const maxH = 760
        const scale = Math.min(1, maxW / img.width, maxH / img.height)
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '')
          return
        }
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        // Prefer transparent WebP for ultra-light crisp storage; falls back to PNG if unsupported
        const webp = canvas.toDataURL('image/webp', 0.88)
        if (webp.startsWith('data:image/webp')) {
          resolve(webp)
        } else {
          resolve(canvas.toDataURL('image/png'))
        }
      }
      img.src = typeof reader.result === 'string' ? reader.result : ''
    }
    reader.readAsDataURL(file)
  })
}

/** Compresses story gallery photo cleanly to <=760px JPEG for lightweight instant loading */
function compressStoryPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Read error'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Image load error'))
      img.onload = () => {
        const maxSide = 760
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '')
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = typeof reader.result === 'string' ? reader.result : ''
    }
    reader.readAsDataURL(file)
  })
}

export function HostContentEditor({
  hostToken,
  onConfigSaved,
  onPreviewAsGuest,
}: HostContentEditorProps) {
  const { config, saveConfig, resetConfig } = useInvitationConfig()
  const [draft, setDraft] = useState<InvitationConfig>(() => config)
  const [localDatetime, setLocalDatetime] = useState<string>(() =>
    isoToLocalDatetimeInput(config.startIso),
  )
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [showBulkAchievements, setShowBulkAchievements] = useState(false)
  const [bulkAchievementsRaw, setBulkAchievementsRaw] = useState('')
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    BACKGROUND_PLAYLIST[0].id,
  )
  const cutoutInputRef = useRef<HTMLInputElement | null>(null)
  const storyPhotoInputRef = useRef<HTMLInputElement | null>(null)
  const storyPhotoTargetIdxRef = useRef<number | null>(null)
  const thankYouPolaroidInputRef = useRef<HTMLInputElement | null>(null)
  const thankYouPolaroidTargetIdxRef = useRef<number | null>(null)
  const previewAudioRef = useRef<HTMLAudioElement | null>(null)
  const lyricsTextareaRef = useRef<HTMLTextAreaElement | null>(null)
  const lyricsFileInputRef = useRef<HTMLInputElement | null>(null)
  const [thankYouQrDataUrl, setThankYouQrDataUrl] = useState('')
  const [copiedThankYouBase, setCopiedThankYouBase] = useState(false)

  const thankYouBaseUrl =
    typeof window !== 'undefined'
      ? buildThankYouUrl(window.location.href)
      : 'https://pbv-graduation.vercel.app/cam-on'

  useEffect(() => {
    let active = true
    QRCode.toDataURL(thankYouBaseUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#1E1F23', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setThankYouQrDataUrl(url)
      })
      .catch(() => {
        // Ignore QR generation error
      })
    return () => {
      active = false
    }
  }, [thankYouBaseUrl])

  const handleDownloadThankYouQr = async () => {
    try {
      const hiResQr = await QRCode.toDataURL(thankYouBaseUrl, {
        width: 1000,
        margin: 3,
        color: { dark: '#1E1F23', light: '#FFFFFF' },
      })
      saveImageForDevice({
        dataUrl: hiResQr,
        filename: 'qr-thiep-cam-on.png',
        title: 'Mã QR Thiệp Cảm Ơn',
      })
    } catch {
      setSaveError('Không thể tạo ảnh mã QR lúc này.')
    }
  }

  const handleCopyThankYouBaseUrl = async () => {
    try {
      await navigator.clipboard.writeText(thankYouBaseUrl)
      setCopiedThankYouBase(true)
      window.setTimeout(() => setCopiedThankYouBase(false), 1800)
    } catch {
      // Ignore clipboard restriction
    }
  }

  const handleThankYouPolaroidUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    const targetIdx = thankYouPolaroidTargetIdxRef.current
    thankYouPolaroidTargetIdxRef.current = null
    if (!file || targetIdx === null) return
    try {
      const compressed = await compressStoryPhoto(file)
      const current =
        draft.thankYouPolaroids.length === 4
          ? [...draft.thankYouPolaroids]
          : [...DEFAULT_THANK_YOU_POLAROIDS]
      current[targetIdx] = compressed
      updateField('thankYouPolaroids', current)
      setSaveMessage(
        `Đã thay ảnh Polaroid số 0${targetIdx + 1} của Thiệp Cảm Ơn! Nhớ bấm "Lưu toàn bộ lên thiệp" nhé.`,
      )
    } catch {
      setSaveError('Không đọc được ảnh này. Hãy chọn file ảnh hợp lệ nhé.')
    } finally {
      event.target.value = ''
    }
  }

  const selectedTrack =
    BACKGROUND_PLAYLIST.find((t) => t.id === selectedTrackId) ??
    BACKGROUND_PLAYLIST[0]

  const updateTrackNote = (trackId: string, value: string) => {
    setDraft((prev) => ({
      ...prev,
      trackNotes: { ...(prev.trackNotes ?? {}), [trackId]: value },
    }))
    setSaveMessage('')
    setSaveError('')
  }

  const updateTrackLyrics = (trackId: string, value: string) => {
    setDraft((prev) => ({
      ...prev,
      trackLyrics: { ...(prev.trackLyrics ?? {}), [trackId]: value },
    }))
    setSaveMessage('')
    setSaveError('')
  }

  const handleInsertCurrentTimestamp = () => {
    const currentSec = previewAudioRef.current?.currentTime ?? 0
    const tag = `${formatLrcTimestamp(currentSec)} `
    const currentText = draft.trackLyrics?.[selectedTrack.id] ?? ''
    const el = lyricsTextareaRef.current

    if (!el) {
      updateTrackLyrics(
        selectedTrack.id,
        currentText ? `${currentText}\n${tag}` : tag,
      )
      return
    }

    const start = el.selectionStart ?? currentText.length
    const lineStart = currentText.lastIndexOf('\n', Math.max(0, start - 1)) + 1
    const nextText =
      currentText.slice(0, lineStart) + tag + currentText.slice(lineStart)
    updateTrackLyrics(selectedTrack.id, nextText)

    window.requestAnimationFrame(() => {
      el.focus()
      const nextCursor = start + tag.length
      el.setSelectionRange(nextCursor, nextCursor)
    })
  }

  const handleImportLyricsFile = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const content = await file.text()
      updateTrackLyrics(selectedTrack.id, content.trim())
      setSaveMessage(
        `Đã nạp lời bài hát cho "${selectedTrack.title}"! Nhớ bấm "Lưu toàn bộ lên thiệp" nhé.`,
      )
    } catch {
      setSaveError('Không đọc được tệp lời bài hát này.')
    } finally {
      event.target.value = ''
    }
  }

  const handleStoryPhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    const targetIdx = storyPhotoTargetIdxRef.current
    storyPhotoTargetIdxRef.current = null
    if (!file || targetIdx === null) return
    try {
      const compressed = await compressStoryPhoto(file)
      const next = draft.filmFrames.map((frame, i) =>
        i === targetIdx ? { ...frame, src: compressed } : frame,
      )
      updateField('filmFrames', next)
      setSaveMessage(
        `Đã thay ảnh khung ${String(targetIdx + 1).padStart(2, '0')}! Nhớ bấm "Lưu toàn bộ lên thiệp" nhé.`,
      )
    } catch {
      setSaveError('Không đọc được ảnh này. Hãy chọn file ảnh hợp lệ nhé.')
    } finally {
      event.target.value = ''
    }
  }

  const handleOpenBulkAchievements = () => {
    if (!showBulkAchievements) {
      setBulkAchievementsRaw(
        draft.achievements
          .map((a) => `${a.year} | ${a.title} | ${a.detail}`)
          .join('\n'),
      )
    }
    setShowBulkAchievements((prev) => !prev)
  }

  const handleApplyBulkAchievements = () => {
    const parsed = bulkAchievementsRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split('|').map((p) => p.trim())
        if (parts.length >= 3) {
          return {
            year: parts[0] || 'DẤU ẤN TIÊU BIỂU',
            title: parts[1] || parts[0],
            detail: parts.slice(2).join(' · '),
          }
        }
        if (parts.length === 2) {
          return {
            year: parts[0] || 'DẤU ẤN TIÊU BIỂU',
            title: parts[1],
            detail: '',
          }
        }
        return {
          year: 'DẤU ẤN TIÊU BIỂU',
          title: parts[0],
          detail: '',
        }
      })

    if (parsed.length > 0) {
      updateField('achievements', parsed)
      setShowBulkAchievements(false)
      setSaveMessage(
        `Đã nạp ${parsed.length} thành tích! Nhớ bấm "Lưu toàn bộ lên thiệp" bên dưới nhé.`,
      )
    }
  }

  const handleCutoutUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const compressed = await compressCutoutPortrait(file)
      updateField('achievementsCutoutImage', compressed)
      setSaveMessage(
        'Đã tải ảnh tách nền mới! Nhớ bấm "Lưu toàn bộ lên thiệp" bên dưới nhé.',
      )
    } catch {
      setSaveError('Không đọc được ảnh này. Hãy chọn file ảnh .PNG hoặc .WebP hợp lệ nhé.')
    } finally {
      event.target.value = ''
    }
  }

  useEffect(() => {
    setDraft(config)
    setLocalDatetime(isoToLocalDatetimeInput(config.startIso))
  }, [config])

  const updateField = <K extends keyof InvitationConfig>(
    key: K,
    value: InvitationConfig[K],
  ) => {
    setSaveMessage('')
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const handleDateTimeChange = (nextLocal: string) => {
    setLocalDatetime(nextLocal)
    setSaveMessage('')
    const derived = deriveDateFieldsFromLocalDatetime(nextLocal)
    if (derived) {
      setDraft((prev) => ({
        ...prev,
        ...derived,
      }))
    }
  }

  const handleAutoMapEmbed = () => {
    const query = `${draft.venueName} ${draft.venueAddress}`.trim()
    if (!query) return
    const embedUrl = buildGoogleMapsEmbedFromQuery(query)
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    setDraft((prev) => ({
      ...prev,
      googleMapsEmbedUrl: embedUrl,
      googleMapsUrl: mapsUrl,
    }))
    setSaveMessage('Đã cập nhật tự động link & khung bản đồ theo địa chỉ!')
  }

  const handleSaveAll = async () => {
    setIsSaving(true)
    setSaveError('')
    setSaveMessage('')
    try {
      const normalized: InvitationConfig = {
        ...draft,
        filmFrames: draft.filmFrames.map((frame, i) => ({
          ...frame,
          frameCode: `${String(i + 1).padStart(2, '0')}A`,
        })),
        calendarTitle: `${draft.vietnameseTitle} — ${draft.graduateName}`,
        calendarDescription: `Trân trọng kính mời bạn đến chung vui trong ${draft.vietnameseTitle} tại ${draft.venueName}, ${draft.venueAddress}.`,
      }
      await saveConfig(hostToken, normalized)
      onConfigSaved()
      setSaveMessage(
        'Đã lưu thay đổi! Mọi khách mở thiệp sẽ thấy ngay nội dung mới.',
      )
    } catch {
      setSaveError(
        'Chưa lưu được thay đổi (phiên đăng nhập có thể đã hết hạn). Bạn vui lòng đăng nhập lại nhé.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = async () => {
    setSaveError('')
    setSaveMessage('')
    try {
      await resetConfig(hostToken)
      setDraft(DEFAULT_INVITATION_CONFIG)
      setLocalDatetime(
        isoToLocalDatetimeInput(DEFAULT_INVITATION_CONFIG.startIso),
      )
      onConfigSaved()
      setSaveMessage('Đã khôi phục toàn bộ nội dung về mẫu mặc định.')
    } catch {
      setSaveError('Không thể khôi phục mặc định lúc này. Vui lòng thử lại.')
    }
  }

  return (
    <div className="space-y-6 pb-4">
      <div className="rounded-[10px] border border-champagne/35 bg-alabaster/70 p-3.5 text-[12px] leading-relaxed text-ink/85">
        Mọi nội dung bạn chỉnh sửa bên dưới sẽ tự động cập nhật trên{' '}
        <strong>
          toàn bộ trang thiệp, lịch, thẻ mời 3D và vé lưu niệm
        </strong>
        .
      </div>

      {/* SECTION 1: THÔNG TIN CHÍNH & BÌA THIỆP */}
      <fieldset className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          1. Thông tin tân cử nhân & Bìa thiệp
        </legend>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-graduate-name" className={LABEL_CLASS}>
              Tên của bạn (Tân cử nhân)
            </label>
            <input
              id="edit-graduate-name"
              type="text"
              value={draft.graduateName}
              onChange={(e) => updateField('graduateName', e.target.value)}
              placeholder="VD: Nguyễn Minh Khang"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-degree-line" className={LABEL_CLASS}>
              Danh hiệu / Khóa học
            </label>
            <input
              id="edit-degree-line"
              type="text"
              value={draft.degreeLine}
              onChange={(e) => updateField('degreeLine', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="edit-university" className={LABEL_CLASS}>
              Tên trường đại học
            </label>
            <input
              id="edit-university"
              type="text"
              value={draft.university}
              onChange={(e) => updateField('university', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-script-title" className={LABEL_CLASS}>
              Chữ uốn lượn tiếng Anh (Calligraphy)
            </label>
            <input
              id="edit-script-title"
              type="text"
              value={draft.scriptTitle}
              onChange={(e) => updateField('scriptTitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-vn-title" className={LABEL_CLASS}>
              Tiêu đề chính tiếng Việt
            </label>
            <input
              id="edit-vn-title"
              type="text"
              value={draft.vietnameseTitle}
              onChange={(e) => updateField('vietnameseTitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="edit-top-left" className={LABEL_CLASS}>
              Chữ trên trái
            </label>
            <input
              id="edit-top-left"
              type="text"
              value={draft.topLineLeft}
              onChange={(e) => updateField('topLineLeft', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edit-top-center" className={LABEL_CLASS}>
              Chữ trên giữa
            </label>
            <input
              id="edit-top-center"
              type="text"
              value={draft.topLineCenter}
              onChange={(e) => updateField('topLineCenter', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edit-top-right" className={LABEL_CLASS}>
              Chữ trên phải
            </label>
            <input
              id="edit-top-right"
              type="text"
              value={draft.topLineRight}
              onChange={(e) => updateField('topLineRight', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="edit-intro-quote" className={LABEL_CLASS}>
            Lời mở đầu gửi khách mời
          </label>
          <textarea
            id="edit-intro-quote"
            rows={2}
            value={draft.introQuote}
            onChange={(e) => updateField('introQuote', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="edit-audio-title" className={LABEL_CLASS}>
            Tên bài nhạc nền hiển thị
          </label>
          <input
            id="edit-audio-title"
            type="text"
            value={draft.audioTitle}
            onChange={(e) => updateField('audioTitle', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </fieldset>

      {/* SECTION 2: NGÀY GIỜ, ĐẾM NGƯỢC & ĐỊA ĐIỂM */}
      <fieldset className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          2. Ngày giờ, Đếm ngược & Địa điểm
        </legend>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-start-dt" className={LABEL_CLASS}>
              Chọn ngày & giờ bắt đầu (tự cập nhật Lịch & Đếm ngược)
            </label>
            <input
              id="edit-start-dt"
              type="datetime-local"
              value={localDatetime}
              onChange={(e) => handleDateTimeChange(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-time-display" className={LABEL_CLASS}>
              Khung giờ hiển thị (Cả ngày / mặc định)
            </label>
            <input
              id="edit-time-display"
              type="text"
              value={draft.timeDisplay}
              onChange={(e) => updateField('timeDisplay', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-morning-time" className={LABEL_CLASS}>
              Khung giờ khách Buổi sáng
            </label>
            <input
              id="edit-morning-time"
              type="text"
              value={draft.morningTimeDisplay}
              placeholder="08:30 — 12:00"
              onChange={(e) => updateField('morningTimeDisplay', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-afternoon-time" className={LABEL_CLASS}>
              Khung giờ khách Buổi chiều
            </label>
            <input
              id="edit-afternoon-time"
              type="text"
              value={draft.afternoonTimeDisplay}
              placeholder="13:30 — 17:00"
              onChange={(e) =>
                updateField('afternoonTimeDisplay', e.target.value)
              }
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-date-display" className={LABEL_CLASS}>
              Ngày hiển thị đầy đủ
            </label>
            <input
              id="edit-date-display"
              type="text"
              value={draft.dateDisplay}
              onChange={(e) => updateField('dateDisplay', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-date-dots" className={LABEL_CLASS}>
              Ngày dạng chấm (bìa & thẻ VIP)
            </label>
            <input
              id="edit-date-dots"
              type="text"
              value={draft.dateDots}
              onChange={(e) => updateField('dateDots', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="edit-venue-name" className={LABEL_CLASS}>
              Tên hội trường / Địa điểm
            </label>
            <input
              id="edit-venue-name"
              type="text"
              value={draft.venueName}
              onChange={(e) => updateField('venueName', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="edit-venue-address" className={LABEL_CLASS}>
              Địa chỉ chi tiết
            </label>
            <input
              id="edit-venue-address"
              type="text"
              value={draft.venueAddress}
              onChange={(e) => updateField('venueAddress', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="edit-maps-url" className={LABEL_CLASS}>
                Link Google Maps
              </label>
              <button
                type="button"
                onClick={handleAutoMapEmbed}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-champagne hover:text-ink"
              >
                <MapPin className="h-3 w-3" />
                <span>Tự tạo bản đồ từ địa chỉ trên</span>
              </button>
            </div>
            <input
              id="edit-maps-url"
              type="url"
              value={draft.googleMapsUrl}
              onChange={(e) => updateField('googleMapsUrl', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="border-t border-ink/8 pt-3 sm:col-span-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className={LABEL_CLASS}>
                Liên hệ khi cần sự trợ giúp (hiển thị dưới bản đồ)
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField('supportContacts', [
                    ...(draft.supportContacts ?? []),
                    { name: '', phone: '' },
                  ])
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-alabaster px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:border-champagne"
              >
                <Plus className="h-3 w-3 text-champagne" />
                <span>Thêm liên hệ</span>
              </button>
            </div>
            <div className="space-y-2">
              {(draft.supportContacts ?? []).map((contact, idx) => (
                <div
                  key={`support-contact-${idx}`}
                  className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                >
                  <input
                    type="text"
                    aria-label={`Tên người hỗ trợ ${idx + 1}`}
                    value={contact.name}
                    placeholder="Tên (VD: Khánh Linh)"
                    onChange={(e) => {
                      const next = (draft.supportContacts ?? []).map((c, i) =>
                        i === idx ? { ...c, name: e.target.value } : c,
                      )
                      updateField('supportContacts', next)
                    }}
                    className={INPUT_CLASS}
                  />
                  <input
                    type="tel"
                    aria-label={`Số điện thoại hỗ trợ ${idx + 1}`}
                    value={contact.phone}
                    placeholder="Số điện thoại"
                    onChange={(e) => {
                      const next = (draft.supportContacts ?? []).map((c, i) =>
                        i === idx ? { ...c, phone: e.target.value } : c,
                      )
                      updateField('supportContacts', next)
                    }}
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'supportContacts',
                        (draft.supportContacts ?? []).filter((_, i) => i !== idx),
                      )
                    }
                    aria-label={`Xóa liên hệ ${idx + 1}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-ink/10 bg-alabaster text-muted transition-colors hover:border-accent-wine/35 hover:text-accent-wine"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </fieldset>

      {/* SECTION 3B: THÀNH TÍCH 4 NĂM & ẢNH CHÂN DUNG TÁCH NỀN */}
      <fieldset className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          4. Thành tích 4 năm & Ảnh tách nền
        </legend>

        <div className="flex flex-wrap items-center gap-4 rounded-[10px] border border-ink/10 bg-alabaster/60 p-3">
          <div
            className="flex h-28 w-20 shrink-0 items-end justify-center overflow-hidden rounded-[8px] border border-ink/10 bg-canvas p-1"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #f0ede8 25%, transparent 25%), linear-gradient(-45deg, #f0ede8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0ede8 75%), linear-gradient(-45deg, transparent 75%, #f0ede8 75%)',
              backgroundSize: '12px 12px',
              backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
            }}
          >
            <img
              src={draft.achievementsCutoutImage}
              alt="Ảnh chân dung tách nền"
              className="max-h-full w-auto object-contain"
            />
          </div>

          <div className="min-w-[180px] flex-1 space-y-2">
            <p className="text-[12px] font-medium text-ink">
              Ảnh người đã tách nền (.PNG)
            </p>
            <p className="text-[11px] leading-relaxed font-light text-muted">
              Tách nền ảnh của bạn (trên iPhone nhấn giữ người → Lưu ảnh, hoặc
              dùng Remove.bg) rồi tải lên đây để đặt nổi cạnh mục thành tích.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                ref={cutoutInputRef}
                type="file"
                accept="image/png,image/webp,image/*"
                onChange={handleCutoutUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => cutoutInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11px] font-medium text-white hover:opacity-90"
              >
                <ImagePlus className="h-3.5 w-3.5 text-champagne-soft" />
                <span>Tải ảnh tách nền của bạn</span>
              </button>
              {draft.achievementsCutoutImage !==
                DEFAULT_INVITATION_CONFIG.achievementsCutoutImage && (
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'achievementsCutoutImage',
                      DEFAULT_INVITATION_CONFIG.achievementsCutoutImage,
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Dùng ảnh mẫu</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-ach-script" className={LABEL_CLASS}>
              Chữ uốn lượn tiếng Anh
            </label>
            <input
              id="edit-ach-script"
              type="text"
              value={draft.achievementsScriptTitle}
              onChange={(e) =>
                updateField('achievementsScriptTitle', e.target.value)
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edit-ach-title" className={LABEL_CLASS}>
              Tiêu đề mục thành tích
            </label>
            <input
              id="edit-ach-title"
              type="text"
              value={draft.achievementsTitle}
              onChange={(e) => updateField('achievementsTitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="edit-ach-subtitle" className={LABEL_CLASS}>
              Mô tả ngắn đầu mục
            </label>
            <input
              id="edit-ach-subtitle"
              type="text"
              value={draft.achievementsSubtitle}
              onChange={(e) =>
                updateField('achievementsSubtitle', e.target.value)
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={LABEL_CLASS}>
              Danh sách thành tích ({draft.achievements.length} mục — 4 mục đầu
              hiện nổi quanh ảnh tách nền)
            </span>
            <button
              type="button"
              onClick={handleOpenBulkAchievements}
              className="cursor-pointer rounded-full border border-champagne/45 bg-alabaster px-3 py-1 text-[11px] font-medium text-champagne hover:border-champagne hover:text-ink"
            >
              {showBulkAchievements
                ? 'Đóng chế độ dán nhanh'
                : 'Dán nhanh nhiều thành tích'}
            </button>
          </div>

          {showBulkAchievements && (
            <div className="space-y-2 rounded-[10px] border border-champagne/35 bg-alabaster/70 p-3">
              <p className="text-[11px] leading-relaxed text-muted">
                Mỗi thành tích 1 dòng theo mẫu:{' '}
                <strong className="font-medium text-ink">
                  Nhãn danh mục | Tên thành tích | Chi tiết / Đơn vị
                </strong>{' '}
                (ví dụ:{' '}
                <em>
                  BẰNG KHEN CẤP THÀNH PHỐ | Bằng khen Thanh niên tiêu biểu | Hội
                  LHTN Việt Nam Thành phố
                </em>
                ).
              </p>
              <textarea
                rows={8}
                value={bulkAchievementsRaw}
                onChange={(e) => setBulkAchievementsRaw(e.target.value)}
                className="w-full rounded-[8px] border border-ink/15 bg-canvas p-2.5 text-[12px] leading-relaxed text-ink focus:border-champagne focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkAchievements(false)}
                  className="cursor-pointer rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-muted hover:text-ink"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleApplyBulkAchievements}
                  className="cursor-pointer rounded-full bg-obsidian px-4 py-1.5 text-[11px] font-medium text-white hover:opacity-90"
                >
                  Áp dụng danh sách này
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {draft.achievements.map((item, idx) => (
              <div
                key={`ach-edit-${idx}`}
                className="grid grid-cols-[auto_24px_1fr_auto] items-start gap-2 rounded-[8px] border border-ink/8 bg-alabaster/50 p-2.5"
              >
                <div className="mt-0.5 flex flex-col gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      updateField(
                        'achievements',
                        moveArrayItem(draft.achievements, idx, idx - 1),
                      )
                    }
                    aria-label={`Đưa thành tích ${idx + 1} lên trước`}
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.achievements.length - 1}
                    onClick={() =>
                      updateField(
                        'achievements',
                        moveArrayItem(draft.achievements, idx, idx + 1),
                      )
                    }
                    aria-label={`Đưa thành tích ${idx + 1} xuống sau`}
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-ink/10 bg-canvas text-muted hover:border-champagne hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
                <span className="mt-1 font-serif text-[13px] italic text-champagne tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <input
                      type="text"
                      aria-label={`Nhãn danh mục thành tích ${idx + 1}`}
                      value={item.year}
                      placeholder="VD: HỌC BỔNG TIÊU BIỂU"
                      onChange={(e) => {
                        const next = draft.achievements.map((a, i) =>
                          i === idx ? { ...a, year: e.target.value } : a,
                        )
                        updateField('achievements', next)
                      }}
                      className="rounded border border-ink/12 bg-canvas px-2 py-1 font-geo text-[11px] font-medium text-champagne"
                    />
                    <input
                      type="text"
                      aria-label={`Tên thành tích ${idx + 1}`}
                      value={item.title}
                      placeholder="Tên thành tích nổi bật..."
                      onChange={(e) => {
                        const next = draft.achievements.map((a, i) =>
                          i === idx ? { ...a, title: e.target.value } : a,
                        )
                        updateField('achievements', next)
                      }}
                      className="rounded border border-ink/12 bg-canvas px-2 py-1 text-[12.5px] font-medium text-ink"
                    />
                  </div>
                  <input
                    type="text"
                    aria-label={`Mô tả thành tích ${idx + 1}`}
                    value={item.detail}
                    placeholder="Đơn vị trao tặng hoặc danh sách ngăn cách bằng ·"
                    onChange={(e) => {
                      const next = draft.achievements.map((a, i) =>
                        i === idx ? { ...a, detail: e.target.value } : a,
                      )
                      updateField('achievements', next)
                    }}
                    className="w-full rounded border border-ink/12 bg-canvas px-2 py-1 text-[11.5px] text-muted"
                  />
                </div>
                {draft.achievements.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'achievements',
                        draft.achievements.filter((_, i) => i !== idx),
                      )
                    }
                    aria-label="Xóa thành tích"
                    className="mt-1 cursor-pointer p-1 text-muted hover:text-accent-wine"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              updateField('achievements', [
                ...draft.achievements,
                {
                  year: 'DẤU ẤN TIÊU BIỂU',
                  title: 'Thành tích mới',
                  detail: 'Đơn vị trao tặng hoặc chi tiết ngắn gọn...',
                },
              ])
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-ink/25 px-3 py-1 text-[11.5px] font-medium text-muted hover:border-champagne hover:text-ink"
          >
            <Plus className="h-3 w-3" />
            <span>Thêm thành tích</span>
          </button>
        </div>

        <div>
          <label htmlFor="edit-ach-quote" className={LABEL_CLASS}>
            Câu châm ngôn ngắn cuối mục
          </label>
          <input
            id="edit-ach-quote"
            type="text"
            value={draft.achievementsQuote}
            onChange={(e) => updateField('achievementsQuote', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </fieldset>

      {/* SECTION 5: LỊCH TRÌNH (TIMELINE) */}
      <fieldset className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          5. Lịch trình buổi lễ (Sáng / Chiều)
        </legend>

        <p className="text-[11.5px] leading-relaxed font-light text-muted">
          Gắn nhãn <strong className="font-medium text-ink">Buổi sáng</strong>{' '}
          hoặc <strong className="font-medium text-ink">Buổi chiều</strong> cho
          từng mốc — khách được phân ca ở tab <em>Tạo link mời</em> sẽ chỉ thấy
          đúng lịch trình buổi của mình.
        </p>

        <div className="space-y-2.5">
          {draft.timeline.map((item, idx) => {
            const currentTag = inferTimelineItemSession(item)
            return (
              <div
                key={`tl-${idx}`}
                className="grid grid-cols-[96px_1fr_auto] items-start gap-2 rounded-[8px] border border-ink/8 bg-alabaster/50 p-2.5"
              >
                <div className="space-y-1.5">
                  <input
                    type="text"
                    aria-label={`Giờ mốc ${idx + 1}`}
                    value={item.time}
                    onChange={(e) => {
                      const next = draft.timeline.map((t, i) =>
                        i === idx ? { ...t, time: e.target.value } : t,
                      )
                      updateField('timeline', next)
                    }}
                    className="w-full rounded border border-ink/12 bg-canvas px-2 py-1.5 font-geo text-[12px] font-semibold text-champagne"
                  />
                  <select
                    aria-label={`Buổi áp dụng cho mốc ${idx + 1}`}
                    value={currentTag}
                    onChange={(e) => {
                      const nextSession = e.target.value as TimelineSessionTag
                      const next = draft.timeline.map((t, i) =>
                        i === idx ? { ...t, session: nextSession } : t,
                      )
                      updateField('timeline', next)
                    }}
                    className="w-full cursor-pointer rounded border border-ink/12 bg-canvas px-1.5 py-1 text-[10.5px] font-medium text-ink focus:border-champagne focus:outline-none"
                  >
                    <option value="morning">Buổi sáng</option>
                    <option value="afternoon">Buổi chiều</option>
                    <option value="both">Cả 2 buổi</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <input
                    type="text"
                    aria-label={`Tiêu đề mốc ${idx + 1}`}
                    value={item.title}
                    onChange={(e) => {
                      const next = draft.timeline.map((t, i) =>
                        i === idx ? { ...t, title: e.target.value } : t,
                      )
                      updateField('timeline', next)
                    }}
                    className="w-full rounded border border-ink/12 bg-canvas px-2 py-1 text-[12.5px] font-medium text-ink"
                  />
                  <input
                    type="text"
                    aria-label={`Mô tả mốc ${idx + 1}`}
                    value={item.description}
                    onChange={(e) => {
                      const next = draft.timeline.map((t, i) =>
                        i === idx ? { ...t, description: e.target.value } : t,
                      )
                      updateField('timeline', next)
                    }}
                    className="w-full rounded border border-ink/12 bg-canvas px-2 py-1 text-[11.5px] text-muted"
                  />
                </div>
                {draft.timeline.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'timeline',
                        draft.timeline.filter((_, i) => i !== idx),
                      )
                    }
                    aria-label="Xóa mốc lịch trình"
                    className="mt-1 cursor-pointer p-1 text-muted hover:text-accent-wine"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )
          })}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                updateField('timeline', [
                  ...draft.timeline,
                  {
                    time: '10:30',
                    title: 'Hoạt động buổi sáng',
                    description: 'Mô tả ngắn gọn...',
                    session: 'morning',
                  },
                ])
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-champagne/55 px-3 py-1 text-[11.5px] font-medium text-ink/80 hover:border-champagne hover:bg-alabaster"
            >
              <Plus className="h-3 w-3 text-champagne" />
              <span>Thêm mốc Buổi sáng</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateField('timeline', [
                  ...draft.timeline,
                  {
                    time: '14:30',
                    title: 'Hoạt động buổi chiều',
                    description: 'Mô tả ngắn gọn...',
                    session: 'afternoon',
                  },
                ])
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-accent-wine/40 px-3 py-1 text-[11.5px] font-medium text-accent-wine hover:border-accent-wine hover:bg-accent-wine/5"
            >
              <Plus className="h-3 w-3" />
              <span>Thêm mốc Buổi chiều</span>
            </button>
          </div>
        </div>
      </fieldset>

      {/* SECTION 6: CHÚ THÍCH ẢNH & LỜI CẢM ƠN CUỐI THIỆP */}
      <fieldset className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          6. Chú thích ảnh & Lời cảm ơn cuối thiệp
        </legend>

        <div className="space-y-2">
          <span className={LABEL_CLASS}>
            Ảnh & Chú thích mục Our Story ({draft.filmFrames.length} ảnh — giữ
            biểu tượng ⋮⋮ kéo thả hoặc bấm ↑↓ để đổi thứ tự, chạm ảnh để thay)
          </span>
          <input
            ref={storyPhotoInputRef}
            type="file"
            accept="image/*"
            onChange={handleStoryPhotoUpload}
            className="hidden"
          />
          <Reorder.Group
            as="div"
            axis="y"
            values={draft.filmFrames}
            onReorder={(next) => updateField('filmFrames', next)}
            className="space-y-2"
          >
            {draft.filmFrames.map((frame, idx) => (
              <StoryFrameReorderRow
                key={frame.id}
                frame={frame}
                idx={idx}
                total={draft.filmFrames.length}
                onReplaceImage={(targetIdx) => {
                  storyPhotoTargetIdxRef.current = targetIdx
                  storyPhotoInputRef.current?.click()
                }}
                onCaptionChange={(targetIdx, caption) => {
                  const next = draft.filmFrames.map((f, i) =>
                    i === targetIdx ? { ...f, caption } : f,
                  )
                  updateField('filmFrames', next)
                }}
                onMove={(fromIdx, toIdx) =>
                  updateField(
                    'filmFrames',
                    moveArrayItem(draft.filmFrames, fromIdx, toIdx),
                  )
                }
                onDelete={(targetIdx) =>
                  updateField(
                    'filmFrames',
                    draft.filmFrames.filter((_, i) => i !== targetIdx),
                  )
                }
              />
            ))}
          </Reorder.Group>

          <button
            type="button"
            onClick={() => {
              const nextNum = draft.filmFrames.length + 1
              updateField('filmFrames', [
                ...draft.filmFrames,
                {
                  id: `film-${Date.now()}`,
                  frameCode: `${String(nextNum).padStart(2, '0')}A`,
                  src: draft.heroImage,
                  alt: `Khoảnh khắc thanh xuân ${nextNum}`,
                  caption: `Kỷ niệm đáng nhớ số ${nextNum}`,
                },
              ])
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-ink/25 px-3 py-1 text-[11.5px] font-medium text-muted hover:border-champagne hover:text-ink"
          >
            <Plus className="h-3 w-3" />
            <span>Thêm khung ảnh mới</span>
          </button>
        </div>

        <div className="space-y-2 border-t border-ink/8 pt-3">
          <span className={LABEL_CLASS}>
            Ảnh & Chú thích Album Lookbook ({draft.lookbookGallery.length} ảnh —
            kéo thả hoặc bấm ↑↓ để đổi thứ tự; ảnh 01 là khung ngang mở đầu)
          </span>
          <Reorder.Group
            as="div"
            axis="y"
            values={draft.lookbookGallery}
            onReorder={(next) => updateField('lookbookGallery', next)}
            className="space-y-2"
          >
            {draft.lookbookGallery.map((photo, idx) => (
              <LookbookPhotoReorderRow
                key={photo.id}
                photo={photo}
                idx={idx}
                total={draft.lookbookGallery.length}
                onCaptionChange={(targetIdx, caption) => {
                  const next = draft.lookbookGallery.map((p, i) =>
                    i === targetIdx ? { ...p, caption } : p,
                  )
                  updateField('lookbookGallery', next)
                }}
                onMove={(fromIdx, toIdx) =>
                  updateField(
                    'lookbookGallery',
                    moveArrayItem(draft.lookbookGallery, fromIdx, toIdx),
                  )
                }
              />
            ))}
          </Reorder.Group>
        </div>

        <div className="grid grid-cols-1 gap-2 border-t border-ink/8 pt-3 sm:grid-cols-3">
          <div>
            <label htmlFor="edit-closing-script" className={LABEL_CLASS}>
              Chữ uốn lượn kết thiệp
            </label>
            <input
              id="edit-closing-script"
              type="text"
              value={draft.closingScriptWord}
              onChange={(e) => updateField('closingScriptWord', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="edit-closing-msg" className={LABEL_CLASS}>
              Lời cảm ơn kết thiệp
            </label>
            <textarea
              id="edit-closing-msg"
              rows={2}
              value={draft.closingMessage}
              onChange={(e) => updateField('closingMessage', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </fieldset>

      {/* SECTION 7: SOUNDTRACK & LYRICS FOR 7 TRACKS */}
      <fieldset className="space-y-3.5 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          7. Đĩa nhạc kỷ niệm & Lời bài hát (7 bài)
        </legend>

        <div className="flex flex-wrap gap-1.5">
          {BACKGROUND_PLAYLIST.map((track) => {
            const active = track.id === selectedTrack.id
            const hasLyrics = Boolean(draft.trackLyrics?.[track.id]?.trim())
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrackId(track.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                  active
                    ? 'border-obsidian bg-obsidian font-medium text-white'
                    : 'border-ink/15 bg-alabaster/70 text-ink hover:border-champagne'
                }`}
              >
                <Disc3
                  className={`h-3 w-3 ${
                    active ? 'text-champagne-soft' : 'text-champagne'
                  }`}
                />
                <span>{track.title}</span>
                {hasLyrics && (
                  <span
                    aria-label="Đã có lời"
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-[#1DB954]' : 'bg-accent-wine'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="rounded-[10px] border border-ink/10 bg-alabaster/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-ink">
                {selectedTrack.title}
              </p>
              <p className="text-[11px] font-light text-muted">
                Thời lượng gốc: {selectedTrack.durationLabel}
              </p>
            </div>
            <audio
              key={selectedTrack.id}
              ref={previewAudioRef}
              controls
              preload="metadata"
              src={selectedTrack.src}
              className="h-9 w-full max-w-[260px]"
            />
          </div>

          <div>
            <label htmlFor="edit-track-note" className={LABEL_CLASS}>
              Câu nhắn thanh xuân hiển thị dưới tên bài
            </label>
            <input
              id="edit-track-note"
              type="text"
              value={draft.trackNotes?.[selectedTrack.id] ?? ''}
              onChange={(e) =>
                updateTrackNote(selectedTrack.id, e.target.value)
              }
              placeholder={selectedTrack.moodNote}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="edit-track-lyrics" className={LABEL_CLASS}>
                Lời bài hát{' '}
                <span className="font-light">
                  (dán lời thường từng dòng, hoặc gắn [mm:ss] để chữ tự chạy khớp
                  nhạc)
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleInsertCurrentTimestamp}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/50 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                >
                  <Clock className="h-3 w-3 text-champagne" />
                  <span>Gắn mốc giây đang phát</span>
                </button>
                <button
                  type="button"
                  onClick={() => lyricsFileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                >
                  <Upload className="h-3 w-3 text-champagne" />
                  <span>Nhập file lời</span>
                </button>
                <input
                  ref={lyricsFileInputRef}
                  type="file"
                  accept=".lrc,.txt,text/plain"
                  onChange={(e) => void handleImportLyricsFile(e)}
                  className="hidden"
                />
              </div>
            </div>

            <textarea
              ref={lyricsTextareaRef}
              id="edit-track-lyrics"
              rows={6}
              value={draft.trackLyrics?.[selectedTrack.id] ?? ''}
              onChange={(e) =>
                updateTrackLyrics(selectedTrack.id, e.target.value)
              }
              placeholder={`Ví dụ chạy khớp từng giây:\n[00:12] Câu hát đầu tiên...\n[00:18] Câu hát tiếp theo...\n\nHoặc dán lời bài hát bình thường (mỗi câu 1 dòng).`}
              className={`${INPUT_CLASS} font-mono text-[12px] leading-relaxed`}
            />

            {(() => {
              const info = parseLyrics(draft.trackLyrics?.[selectedTrack.id])
              if (info.mode === 'empty') return null
              return (
                <p className="mt-1 text-[11px] text-muted">
                  {info.mode === 'synced'
                    ? `Đã nhận diện ${info.lines.length} câu lời chạy khớp từng giây (khách chạm vào câu hát sẽ tua đúng giây đó).`
                    : `Đã nhận diện ${info.lines.length} dòng lời bài hát hiển thị dạng trang thơ.`}
                </p>
              )
            })()}
          </div>
        </div>
      </fieldset>

      {/* SECTION 8: THIỆP CẢM ƠN SAU LỄ & MÃ QR QUÀ ĐÁP LỄ */}
      <fieldset className="space-y-4 rounded-[10px] border border-ink/10 bg-canvas p-4">
        <legend className="px-2 font-geo text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
          8. Thiệp Cảm Ơn sau lễ (/cam-on)
        </legend>

        {/* Universal QR Card for Printing on Thank-You Gift Tags */}
        <div className="flex flex-wrap items-center gap-4 rounded-[10px] border border-champagne/35 bg-alabaster/70 p-3.5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-ink/10 bg-white p-1.5 shadow-2xs">
            {thankYouQrDataUrl ? (
              <img
                src={thankYouQrDataUrl}
                alt="Mã QR dẫn tới trang Thiệp Cảm Ơn"
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-[10px] text-muted">Đang tạo QR...</span>
            )}
          </div>

          <div className="min-w-[190px] flex-1 space-y-2">
            <p className="text-[12.5px] font-semibold text-ink">
              Mã QR in lên quà đáp lễ
            </p>
            <p className="text-[11.5px] leading-relaxed font-light text-muted">
              Khách quét mã QR này sẽ vào thẳng{' '}
              <strong className="font-medium text-ink">/cam-on</strong> rồi dán{' '}
              <strong className="font-medium text-ink">
                link thiệp mời riêng (hoặc cả tin nhắn mời)
              </strong>{' '}
              để mở bình hoa & lá thư gọi đúng tên của mình.
            </p>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void handleDownloadThankYouQr()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11px] font-medium text-white hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5 text-champagne-soft" />
                <span>Tải mã QR (.PNG)</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyThankYouBaseUrl()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-ink hover:border-obsidian"
              >
                {copiedThankYouBase ? (
                  <Check className="h-3 w-3 text-accent-wine" />
                ) : (
                  <Copy className="h-3 w-3 text-champagne" />
                )}
                <span>
                  {copiedThankYouBase ? 'Đã copy link' : 'Copy link /cam-on'}
                </span>
              </button>

              <a
                href={thankYouBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-muted hover:border-obsidian hover:text-ink"
              >
                <ExternalLink className="h-3 w-3" />
                <span>Mở xem thử</span>
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-ty-heading" className={LABEL_CLASS}>
              Tiêu đề bìa cảm ơn
            </label>
            <input
              id="edit-ty-heading"
              type="text"
              value={draft.thankYouHeading}
              onChange={(e) => updateField('thankYouHeading', e.target.value)}
              placeholder="VD: Cảm ơn thật nhiều!"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="edit-ty-signoff" className={LABEL_CLASS}>
              Dòng ký tên cuối thư
            </label>
            <input
              id="edit-ty-signoff"
              type="text"
              value={draft.thankYouSignOff}
              onChange={(e) => updateField('thankYouSignOff', e.target.value)}
              placeholder="VD: Thương mến,"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="edit-ty-template" className={LABEL_CLASS}>
            Nội dung lời cảm ơn chung{' '}
            <span className="font-light">
              (dùng {'{ten}'} để tự ghép đúng tên từng khách mời)
            </span>
          </label>
          <textarea
            id="edit-ty-template"
            rows={4}
            value={draft.thankYouMessageTemplate}
            onChange={(e) =>
              updateField('thankYouMessageTemplate', e.target.value)
            }
            placeholder="Cảm ơn {ten} đã đến chung vui..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2">
          <span className={LABEL_CLASS}>
            4 ảnh Polaroid đung đưa quanh lá thư (chạm ảnh để thay)
          </span>
          <input
            ref={thankYouPolaroidInputRef}
            type="file"
            accept="image/*"
            onChange={handleThankYouPolaroidUpload}
            className="hidden"
          />
          <div className="grid grid-cols-4 gap-2">
            {(draft.thankYouPolaroids.length === 4
              ? draft.thankYouPolaroids
              : DEFAULT_THANK_YOU_POLAROIDS
            ).map((src, idx) => (
              <button
                key={`ty-pol-${idx}`}
                type="button"
                onClick={() => {
                  thankYouPolaroidTargetIdxRef.current = idx
                  thankYouPolaroidInputRef.current?.click()
                }}
                title={`Bấm để đổi ảnh Polaroid ${idx + 1}`}
                className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-[8px] border border-ink/12 bg-stage"
              >
                <img
                  src={src}
                  alt={`Ảnh Polaroid cảm ơn ${idx + 1}`}
                  className="h-full w-full object-cover object-top transition-opacity group-hover:opacity-75"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Đổi ảnh
                </span>
                <span className="absolute top-1 left-1 rounded bg-obsidian/70 px-1.5 py-0.5 font-geo text-[9px] text-white tabular-nums">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      {/* Feedback Banner */}
      {saveMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[10px] border border-champagne/50 bg-champagne-soft/35 px-4 py-3 text-[12.5px] font-medium text-ink"
        >
          <Check className="h-4 w-4 shrink-0 text-accent-wine" />
          <span>{saveMessage}</span>
        </div>
      )}
      {saveError && (
        <div
          role="alert"
          className="rounded-[10px] border border-accent-wine/30 bg-accent-wine/5 px-4 py-3 text-[12.5px] font-medium text-accent-wine"
        >
          {saveError}
        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-10 -mx-6 border-t border-ink/10 bg-canvas/95 px-6 py-3.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-5 py-2.5 text-[12px] font-medium text-white shadow-sm hover:opacity-90 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5 text-champagne-soft" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu toàn bộ lên thiệp'}</span>
            </button>

            <button
              type="button"
              onClick={onPreviewAsGuest}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink hover:border-obsidian"
            >
              <Eye className="h-3.5 w-3.5 text-champagne" />
              <span>Xem thiệp ngay</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-2 text-[11px] font-medium text-muted hover:border-accent-wine hover:text-accent-wine"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Mặc định</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
