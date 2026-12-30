import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarClock,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  FlipHorizontal2,
  Frame,
  ImagePlus,
  LayoutGrid,
  Music,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  SwitchCamera,
  Type,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { AudioTrack } from '../data/invitation'
import {
  fetchPhotoboothDeviceQuota,
  uploadAndPublishPhotoboothPost,
  type PhotoboothDeviceQuota,
  type PhotoboothGallerySettings,
  type PhotoboothPost,
} from '../lib/rsvpApi'
import { fireChampagneBurst } from '../utils/confetti'
import { buildPersonalizedInviteUrl } from '../utils/inviteLink'
import {
  FILM_FILTER_OPTIONS,
  getLayoutGeometry,
  getLayoutSpec,
  PHOTOBOOTH_FRAMES,
  PHOTOBOOTH_LAYOUTS,
  QUICK_BOOTH_CAPTIONS,
  renderPhotoboothToCanvas,
  type FilmFilterKey,
  type PhotoboothFrameKey,
  type PhotoboothLayoutKey,
} from '../utils/photoboothTemplates'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playCameraShutter, playQuietPress, playRevealChime } from '../utils/soundEffects'

interface PhotoboothStudioProps {
  guestName: string
  inviteCode?: string
  currentTrack?: AudioTrack
  allTracks?: readonly AudioTrack[]
  onSelectTrack?: (trackId: string) => void
  gallerySettings: PhotoboothGallerySettings
  onPostPublished: (post: PhotoboothPost) => void
}

type CameraFacing = 'user' | 'environment'
type BoothToolTab = 'frame' | 'layout' | 'filter' | 'caption'

const MAX_SLOTS = 6
const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

const SHORT_FRAME_LABELS: Record<PhotoboothFrameKey, string> = {
  'velvet-ribbon': 'Nhung Đỏ',
  'coquette-bouquet': 'Gấu & Hoa',
  'giay-khen': 'Giấy Khen',
  'spotify-2026': 'Spotify',
  'cinema-caramel': 'Vé Phim',
  'airmail-saigon': 'Bưu Thiếp',
}

const SHORT_LAYOUT_LABELS: Record<PhotoboothLayoutKey, string> = {
  'grid-2x2': '2×2',
  'strip-4': '4-Cut',
  'strip-3': '3-Cut',
  'big-2': '2-Cut',
  'grid-2x3': '2×3',
}

function LayoutMiniIcon({
  cols,
  rows,
  active,
}: {
  cols: number
  rows: number
  active: boolean
}) {
  const isStrip = cols === 1 && rows >= 3
  return (
    <span
      aria-hidden="true"
      className={`inline-grid rounded-[3px] border p-[2px] ${
        isStrip ? 'h-[24px] w-[12px]' : 'h-[24px] w-[18px]'
      } ${
        active
          ? 'border-champagne-soft/80 bg-white/10'
          : 'border-ink/25 bg-alabaster'
      }`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        gap: '1.5px',
      }}
    >
      {Array.from({ length: cols * rows }).map((_, i) => (
        <span
          key={i}
          className={`rounded-[1px] ${
            active ? 'bg-champagne-soft' : 'bg-ink/35'
          }`}
        />
      ))}
    </span>
  )
}

/**
 * Compact Boutique Korean Photobooth Studio running 100% in the browser:
 * - Single-screen Preview-First stage with quick prev/next frame arrows & full-screen zoom preview
 * - Compact 4-tab thumb dock (Khung · Bố cục · Màu · Chữ) right below live WYSIWYG preview
 * - 5 Standard Photobooth Layouts + 6 Pinterest Signature Frames + 4 Film Filters + 35mm Date Stamp
 * - Front/Back live camera always mounted inline for iOS Safari & Zalo WKWebView compatibility
 */
export function PhotoboothStudio({
  guestName,
  inviteCode,
  currentTrack,
  allTracks,
  onSelectTrack,
  gallerySettings,
  onPostPublished,
}: PhotoboothStudioProps) {
  const { config } = useInvitationConfig()
  const [photos, setPhotos] = useState<(string | null)[]>(() =>
    Array.from({ length: MAX_SLOTS }, () => null),
  )
  const [layoutKey, setLayoutKey] = useState<PhotoboothLayoutKey>('grid-2x2')
  const [frameKey, setFrameKey] = useState<PhotoboothFrameKey>('velvet-ribbon')
  const [filterKey, setFilterKey] = useState<FilmFilterKey>('kodak')
  const [customCaption, setCustomCaption] = useState('')
  const [showFilmDateStamp, setShowFilmDateStamp] = useState(true)
  const [activeToolTab, setActiveToolTab] = useState<BoothToolTab>('frame')
  const [zoomPreviewUrl, setZoomPreviewUrl] = useState<string | null>(null)

  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user')
  const [isMirrored, setIsMirrored] = useState(true)
  const [isSwitchingCamera, setIsSwitchingCamera] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [countdown, setCountdown] = useState<number | null>(null)
  const [showFlash, setShowFlash] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishNotice, setPublishNotice] = useState('')
  const [publishError, setPublishError] = useState('')
  const [showLockedModal, setShowLockedModal] = useState(false)
  const [deviceQuota, setDeviceQuota] = useState<PhotoboothDeviceQuota | null>(
    null,
  )
  const [fontsReadyTick, setFontsReadyTick] = useState(0)

  useEffect(() => {
    if (!gallerySettings.uploadsOpen) return
    let active = true
    void fetchPhotoboothDeviceQuota().then((q) => {
      if (active) setDeviceQuota(q)
    })
    return () => {
      active = false
    }
  }, [gallerySettings.uploadsOpen])

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const targetSlotRef = useRef<number | null>(null)
  const countdownTimerRef = useRef<number | null>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const verifiedCode = inviteCode?.trim() || ''

  const activeLayout = useMemo(() => getLayoutSpec(layoutKey), [layoutKey])
  const activeGeo = useMemo(
    () => getLayoutGeometry(layoutKey, frameKey),
    [layoutKey, frameKey],
  )
  const activeFrameIndex = Math.max(
    0,
    PHOTOBOOTH_FRAMES.findIndex((item) => item.key === frameKey),
  )
  const activeFrameSpec =
    PHOTOBOOTH_FRAMES[activeFrameIndex] ?? PHOTOBOOTH_FRAMES[0]
  const activeFilter =
    FILM_FILTER_OPTIONS.find((item) => item.key === filterKey) ??
    FILM_FILTER_OPTIONS[0]

  const visiblePhotos = photos.slice(0, activeLayout.count)
  const filledCount = visiblePhotos.filter(Boolean).length

  // Keep stage snug (~300px tall for 4x6 grids, ~324px for tall 2x6 strips) while keeping 1:1 hitbox ratio
  const isTallStrip = layoutKey === 'strip-4' || layoutKey === 'strip-3'
  const stageTargetHeight = isTallStrip ? 324 : 300
  const stageWidthPx = Math.min(
    activeLayout.previewMaxWidth,
    Math.round(stageTargetHeight * (activeGeo.canvasW / activeGeo.canvasH)),
  )

  const stepFrame = (delta: number) => {
    playQuietPress()
    const nextIdx =
      (activeFrameIndex + delta + PHOTOBOOTH_FRAMES.length) %
      PHOTOBOOTH_FRAMES.length
    setFrameKey(PHOTOBOOTH_FRAMES[nextIdx].key)
  }

  const handleOpenZoomPreview = () => {
    const canvas = previewCanvasRef.current
    if (!canvas) return
    playQuietPress()
    try {
      setZoomPreviewUrl(canvas.toDataURL('image/png'))
    } catch {
      // Ignore tainted canvas errors if any
    }
  }

  const qrTargetUrl = useMemo(() => {
    if (typeof window === 'undefined') {
      return 'https://thiep-tot-nghiep-orpin.vercel.app/'
    }
    const base = window.location.origin + window.location.pathname
    return verifiedCode
      ? buildPersonalizedInviteUrl(base, guestName, verifiedCode)
      : base
  }, [guestName, verifiedCode])

  // Trigger a crisp canvas repaint as soon as Google Fonts finish loading
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return
    let active = true
    document.fonts.ready
      .then(() => {
        if (active) setFontsReadyTick((n) => n + 1)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Live WYSIWYG preview render
  useEffect(() => {
    const canvas = previewCanvasRef.current
    if (!canvas) return
    let cancelled = false

    const renderScale =
      layoutKey === 'strip-4' || layoutKey === 'strip-3' ? 0.65 : 0.56

    void renderPhotoboothToCanvas({
      canvas,
      layoutKey,
      frameKey,
      filterCss: activeFilter.cssFilter,
      photos,
      guestName,
      customCaption,
      showFilmDateStamp,
      spotifyTrackTitle: currentTrack?.title,
      spotifyTrackDuration: currentTrack?.durationLabel,
      config,
      qrTargetUrl,
      renderScale,
      isCancelled: () => cancelled,
    })

    return () => {
      cancelled = true
    }
  }, [
    layoutKey,
    frameKey,
    activeFilter.cssFilter,
    photos,
    guestName,
    customCaption,
    showFilmDateStamp,
    currentTrack?.title,
    currentTrack?.durationLabel,
    config,
    qrTargetUrl,
    fontsReadyTick,
  ])

  const stopCamera = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current)
      countdownTimerRef.current = null
    }
    setCountdown(null)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  const applyInlineVideoAttributes = useCallback((video: HTMLVideoElement) => {
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.autoplay = true
    video.controls = false
    video.setAttribute('playsinline', 'true')
    video.setAttribute('webkit-playsinline', 'true')
    video.setAttribute('x5-playsinline', 'true')
    video.setAttribute('x5-video-player-type', 'h5')
    video.setAttribute('muted', '')
    video.setAttribute('autoplay', '')
    video.setAttribute('x-webkit-airplay', 'deny')
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    applyInlineVideoAttributes(video)

    const resumeIfStreaming = () => {
      if (streamRef.current?.active && video.paused) {
        video.muted = true
        video.play().catch(() => {})
      }
    }

    video.addEventListener('pause', resumeIfStreaming)
    video.addEventListener('webkitendfullscreen', resumeIfStreaming)
    return () => {
      video.removeEventListener('pause', resumeIfStreaming)
      video.removeEventListener('webkitendfullscreen', resumeIfStreaming)
    }
  }, [applyInlineVideoAttributes])

  useEffect(() => {
    if (!isCameraActive) return
    const timer = window.setInterval(() => {
      const video = videoRef.current
      if (video && streamRef.current?.active && video.paused) {
        video.muted = true
        video.play().catch(() => {})
      }
    }, 600)
    return () => window.clearInterval(timer)
  }, [isCameraActive])

  const attachStreamToVideo = useCallback(
    (stream: MediaStream) => {
      const bind = () => {
        const video = videoRef.current
        if (!video) return
        applyInlineVideoAttributes(video)
        if (video.srcObject !== stream) {
          video.srcObject = stream
        }
        video.play().catch(() => {})
      }
      window.requestAnimationFrame(() => {
        bind()
        window.setTimeout(bind, 120)
      })
    },
    [applyInlineVideoAttributes],
  )

  const openCameraWithFacing = useCallback(
    async (targetFacing: CameraFacing, strictSwitch = false) => {
      setCameraError('')
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraError(
          'Trình duyệt hiện chưa hỗ trợ mở camera — bạn có thể chọn ảnh từ máy bên cạnh nhé.',
        )
        return
      }

      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current)
        countdownTimerRef.current = null
        setCountdown(null)
      }

      const currentDeviceId =
        streamRef.current?.getVideoTracks()[0]?.getSettings().deviceId ?? ''

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }

      const requestStream = (facing: CameraFacing, exact: boolean) =>
        navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: exact ? { exact: facing } : { ideal: facing },
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
          audio: false,
        })

      try {
        const stream = await requestStream(targetFacing, strictSwitch)
        streamRef.current = stream
        setCameraFacing(targetFacing)
        setIsMirrored(targetFacing === 'user')
        setIsCameraActive(true)
        attachStreamToVideo(stream)
      } catch {
        if (strictSwitch) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices()
            const videoInputs = devices.filter((d) => d.kind === 'videoinput')
            const preferredRegex =
              targetFacing === 'environment'
                ? /back|rear|environment|sau/i
                : /front|user|trước|selfie/i
            const alternate =
              videoInputs.find(
                (d) =>
                  d.deviceId !== currentDeviceId &&
                  preferredRegex.test(d.label),
              ) ?? videoInputs.find((d) => d.deviceId !== currentDeviceId)

            if (alternate?.deviceId) {
              const altStream = await navigator.mediaDevices.getUserMedia({
                video: {
                  deviceId: { exact: alternate.deviceId },
                  width: { ideal: 960 },
                  height: { ideal: 720 },
                },
                audio: false,
              })
              streamRef.current = altStream
              setCameraFacing(targetFacing)
              setIsMirrored(targetFacing === 'user')
              setIsCameraActive(true)
              attachStreamToVideo(altStream)
              return
            }
          } catch {
            // Fall through to reopening previous camera
          }

          try {
            const fallbackStream = await requestStream(cameraFacing, false)
            streamRef.current = fallbackStream
            setIsCameraActive(true)
            attachStreamToVideo(fallbackStream)
            setCameraError(
              targetFacing === 'environment'
                ? 'Thiết bị này hiện không có camera sau.'
                : 'Thiết bị này hiện không có camera trước.',
            )
            return
          } catch {
            // Fall through to permission error
          }
        }
        setIsCameraActive(false)
        setCameraError(
          'Không thể truy cập camera. Hãy cấp quyền hoặc bấm "Chọn ảnh từ máy" để ghép khung ảnh ngay nhé.',
        )
      }
    },
    [attachStreamToVideo, cameraFacing],
  )

  const handleOpenCamera = async () => {
    await openCameraWithFacing(cameraFacing, false)
  }

  const handleSwitchCamera = async () => {
    if (isSwitchingCamera || countdown !== null) return
    const nextFacing: CameraFacing =
      cameraFacing === 'user' ? 'environment' : 'user'
    setIsSwitchingCamera(true)
    try {
      await openCameraWithFacing(nextFacing, true)
    } finally {
      setIsSwitchingCamera(false)
    }
  }

  const captureFromVideo = useCallback(() => {
    const video = videoRef.current
    if (!video || video.videoWidth === 0) return

    const canvas = document.createElement('canvas')
    const w = 800
    const h = 600
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (isMirrored) {
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    const videoRatio = video.videoWidth / video.videoHeight
    const targetRatio = w / h
    let sx = 0
    let sy = 0
    let sw = video.videoWidth
    let sh = video.videoHeight
    if (videoRatio > targetRatio) {
      sw = video.videoHeight * targetRatio
      sx = (video.videoWidth - sw) / 2
    } else {
      sh = video.videoWidth / targetRatio
      sy = (video.videoHeight - sh) / 2
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h)

    const snapshot = canvas.toDataURL('image/jpeg', 0.92)
    playCameraShutter()
    setShowFlash(true)
    window.setTimeout(() => setShowFlash(false), 180)

    const requiredCount = activeLayout.count
    setPhotos((prev) => {
      const next = [...prev]
      const emptyIdx = next
        .slice(0, requiredCount)
        .findIndex((item) => item === null)
      const targetIdx = emptyIdx === -1 ? requiredCount - 1 : emptyIdx
      next[targetIdx] = snapshot
      if (next.slice(0, requiredCount).every(Boolean)) {
        window.setTimeout(() => {
          stopCamera()
          playRevealChime()
        }, 280)
      }
      return next
    })
  }, [activeLayout.count, isMirrored, stopCamera])

  const handleCaptureWithCountdown = () => {
    if (countdown !== null) return
    if (videoRef.current?.paused && streamRef.current?.active) {
      videoRef.current.muted = true
      videoRef.current.play().catch(() => {})
    }
    setCountdown(3)
    let remaining = 3
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1
      if (remaining > 0) {
        setCountdown(remaining)
      } else {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current)
          countdownTimerRef.current = null
        }
        setCountdown(null)
        captureFromVideo()
      }
    }, 850)
  }

  const openFilePickerForSlot = (slotIdx: number | null) => {
    targetSlotRef.current = slotIdx
    fileInputRef.current?.click()
  }

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(
      0,
      activeLayout.count,
    )
    if (files.length === 0) return

    const requestedSlot = targetSlotRef.current
    targetSlotRef.current = null

    files.forEach((file, fileOffset) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : null
        if (!result) return
        setPhotos((prev) => {
          const next = [...prev]
          if (requestedSlot !== null && fileOffset === 0) {
            next[requestedSlot] = result
            return next
          }
          const emptyIdx = next
            .slice(0, activeLayout.count)
            .findIndex((item) => item === null)
          const idx =
            emptyIdx === -1 ? Math.min(activeLayout.count - 1, fileOffset) : emptyIdx
          next[idx] = result
          return next
        })
      }
      reader.readAsDataURL(file)
    })

    playCameraShutter()
    event.target.value = ''
  }

  const handleFillSamplePhotos = () => {
    playCameraShutter()
    const pool = [
      ...config.lookbookGallery.map((frame) => getDisplayImageSrc(frame.src)),
      getDisplayImageSrc(config.heroImage),
      getDisplayImageSrc(config.spreadLeftImage),
    ]
    setPhotos(
      Array.from({ length: MAX_SLOTS }, (_, idx) => pool[idx % pool.length] ?? null),
    )
  }

  const handleClearSlot = (idx: number) => {
    setPhotos((prev) => prev.map((item, i) => (i === idx ? null : item)))
  }

  const handleResetAll = () => {
    stopCamera()
    setPhotos(Array.from({ length: MAX_SLOTS }, () => null))
    setPublishNotice('')
    setPublishError('')
  }

  const handlePublishToGallery = async () => {
    setPublishNotice('')
    setPublishError('')

    // Before graduation day (default locked state): show warm graduation-day invite notice!
    if (!gallerySettings.uploadsOpen) {
      setShowLockedModal(true)
      return
    }

    if (filledCount === 0) {
      setPublishError('Hãy chụp hoặc chọn ít nhất 1 ảnh trước khi đăng lên kho nhé!')
      return
    }

    if (isPublishing) return
    setIsPublishing(true)

    try {
      if ('fonts' in document) {
        try {
          await document.fonts.ready
        } catch {
          // Proceed safely
        }
      }

      const publishCanvas = document.createElement('canvas')
      const publishScale =
        layoutKey === 'strip-4' || layoutKey === 'strip-3' ? 0.85 : 0.75
      await renderPhotoboothToCanvas({
        canvas: publishCanvas,
        layoutKey,
        frameKey,
        filterCss: activeFilter.cssFilter,
        photos,
        guestName,
        customCaption,
        showFilmDateStamp,
        spotifyTrackTitle: currentTrack?.title,
        spotifyTrackDuration: currentTrack?.durationLabel,
        config,
        qrTargetUrl,
        renderScale: publishScale,
      })

      const blob = await new Promise<Blob | null>((resolve) => {
        publishCanvas.toBlob((result) => resolve(result), 'image/jpeg', 0.88)
      })
      if (!blob) {
        throw new Error('BLOB_FAILED')
      }

      const { post: created, quota } = await uploadAndPublishPhotoboothPost({
        blob,
        guestName: guestName.trim() || config.defaultGuestName,
        caption: customCaption.trim(),
        frameKey,
        layoutKey,
      })

      setDeviceQuota(quota)
      onPostPublished(created)
      fireChampagneBurst(0.5, 0.62)
      playRevealChime()
      setPublishNotice(
        `Đã đăng lên Kho Ảnh Kỷ Yếu Chung! (Thiết bị này còn ${quota.remainingCount}/${quota.maxPerDevice} lượt đăng ảnh.)`,
      )
    } catch (err) {
      const typedErr = err as Error & { code?: string }
      if (
        typedErr?.code === 'GALLERY_UPLOADS_LOCKED' ||
        typedErr?.message?.includes('GALLERY_UPLOADS_LOCKED')
      ) {
        setShowLockedModal(true)
      } else if (typedErr?.code === 'DEVICE_UPLOAD_LIMIT_REACHED') {
        setDeviceQuota({ usedCount: 10, maxPerDevice: 10, remainingCount: 0 })
        setPublishError(
          typedErr.message ||
            'Thiết bị này đã đăng đủ tối đa 10 ảnh lên Kho Ảnh Chung rồi nhé! Bạn vẫn có thể chụp và lưu ảnh về máy thoải mái.',
        )
      } else {
        setPublishError(
          typedErr?.message ||
            'Chưa thể đăng ảnh lúc này. Bạn vui lòng thử lại sau nhé!',
        )
      }
    } finally {
      setIsPublishing(false)
    }
  }

  const handleDownloadStrip = async () => {
    if (filledCount === 0 || isExporting) return
    setIsExporting(true)

    try {
      if ('fonts' in document) {
        try {
          await document.fonts.ready
        } catch {
          // Proceed safely
        }
      }

      const exportCanvas = document.createElement('canvas')
      await renderPhotoboothToCanvas({
        canvas: exportCanvas,
        layoutKey,
        frameKey,
        filterCss: activeFilter.cssFilter,
        photos,
        guestName,
        customCaption,
        showFilmDateStamp,
        spotifyTrackTitle: currentTrack?.title,
        spotifyTrackDuration: currentTrack?.durationLabel,
        config,
        qrTargetUrl,
        renderScale: 1,
      })

      await new Promise<void>((resolve) => {
        exportCanvas.toBlob((blob) => {
          if (!blob) {
            resolve()
            return
          }
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `photobooth-${frameKey}-${layoutKey}.png`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          window.setTimeout(() => {
            URL.revokeObjectURL(url)
            resolve()
          }, 900)
        }, 'image/png')
      })

      fireChampagneBurst(0.5, 0.65)
      playRevealChime()
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <section
      id="photobooth-studio"
      aria-label="Trạm chụp ảnh Photobooth kỷ yếu nhiều khung chuẩn studio"
      className="relative overflow-hidden bg-alabaster px-4 py-12 text-center"
    >
      {/* Compact Editorial Section Header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          GRADUATION PHOTO BOOTH
        </p>
        <h2 className="mt-1 font-serif text-[26px] leading-snug font-light text-ink">
          Photobooth Kỷ Yếu Mini
        </h2>
        <p className="mx-auto mt-1 max-w-[320px] text-[12px] leading-relaxed font-light text-muted">
          Chụp ảnh hoặc tải ảnh từ máy, đổi mẫu khung xem trực tiếp ngay dưới đây
        </p>
      </motion.header>

      {/* Unified Compact Studio Console Card — fits comfortably in a single viewport */}
      <div className="mt-5 rounded-[18px] border border-ink/8 bg-canvas p-3 shadow-[0_20px_50px_-28px_rgba(26,27,30,0.18)]">
        {/* Row 1: Single-line Capture / Upload / Quick Demo Bar */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={isCameraActive ? stopCamera : handleOpenCamera}
              className="cta-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11px] font-medium text-white shadow-xs transition-opacity hover:opacity-92"
            >
              <Camera
                className="h-3.5 w-3.5 text-champagne-soft"
                strokeWidth={1.75}
              />
              <span>{isCameraActive ? 'Tắt cam' : 'Mở camera'}</span>
            </button>

            <button
              type="button"
              onClick={() => openFilePickerForSlot(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-alabaster/75 px-3 py-1.5 text-[11px] font-medium text-ink transition-colors hover:border-ink"
            >
              <ImagePlus
                className="h-3.5 w-3.5 text-champagne"
                strokeWidth={1.75}
              />
              <span>Chọn ảnh</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {filledCount === 0 ? (
              <button
                type="button"
                onClick={handleFillSamplePhotos}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-alabaster/60 px-2.5 py-1.5 text-[11px] font-medium text-champagne transition-colors hover:border-champagne hover:bg-canvas"
              >
                <Sparkles className="h-3 w-3" strokeWidth={1.75} />
                <span>Ảnh mẫu</span>
              </button>
            ) : (
              <>
                <span className="rounded-full bg-alabaster px-2.5 py-1 font-geo text-[10px] font-medium text-muted tabular-nums">
                  {filledCount}/{activeLayout.count} ảnh
                </span>
                <button
                  type="button"
                  onClick={handleResetAll}
                  aria-label="Xóa ảnh làm lại"
                  title="Làm lại"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-alabaster/75 text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {cameraError && (
          <p className="mt-2.5 rounded-[8px] border border-accent-wine/20 bg-alabaster/70 px-3 py-1.5 text-[11px] leading-relaxed text-accent-wine">
            {cameraError}
          </p>
        )}

        {/* Row 2: Unified Visual Stage (Camera OR Live WYSIWYG Printed Preview) */}
        <div className="relative mt-2.5 rounded-[12px] bg-alabaster/85 px-2.5 py-3">
          {/* Live Camera Viewfinder (always mounted so iOS/Zalo WKWebView honors inline playback) */}
          <div className={isCameraActive ? 'block' : 'hidden'}>
            <div className="relative mx-auto overflow-hidden rounded-[10px] border border-ink/15 bg-black shadow-md">
              <div className="relative overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  controls={false}
                  disablePictureInPicture
                  disableRemotePlayback
                  onLoadedMetadata={(e) => {
                    e.currentTarget.muted = true
                    e.currentTarget.play().catch(() => {})
                  }}
                  style={{
                    filter: activeFilter.cssFilter,
                    transform: isMirrored ? 'scaleX(-1)' : 'none',
                    WebkitTransform: isMirrored ? 'scaleX(-1)' : 'none',
                  }}
                  className="booth-video pointer-events-none block aspect-[4/3] w-full object-cover select-none"
                />

                <div className="pointer-events-none absolute inset-x-0 top-2 flex items-center justify-between gap-2 px-2.5">
                  <span className="rounded-full bg-obsidian/65 px-2.5 py-0.5 font-geo text-[9px] font-medium tracking-[0.14em] text-champagne-soft uppercase backdrop-blur-md">
                    {cameraFacing === 'user' ? 'Cam trước' : 'Cam sau'}
                  </span>

                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsMirrored((prev) => !prev)}
                      disabled={countdown !== null}
                      aria-label="Lật gương khung hình camera"
                      title="Lật gương"
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-1 text-[10.5px] font-medium backdrop-blur-md transition-colors disabled:opacity-50 ${
                        isMirrored
                          ? 'border-champagne-soft/45 bg-obsidian/80 text-champagne-soft'
                          : 'border-white/25 bg-obsidian/65 text-white/90 hover:bg-obsidian/85'
                      }`}
                    >
                      <FlipHorizontal2 className="h-3 w-3" strokeWidth={1.7} />
                      <span>Lật</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSwitchCamera()}
                      disabled={isSwitchingCamera || countdown !== null}
                      aria-label={
                        cameraFacing === 'user'
                          ? 'Chuyển sang camera sau'
                          : 'Chuyển sang camera trước'
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-obsidian/70 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md transition-colors hover:bg-obsidian/90 disabled:opacity-50"
                    >
                      <SwitchCamera
                        className="h-3 w-3 text-champagne-soft"
                        strokeWidth={1.7}
                      />
                      <span>
                        {isSwitchingCamera
                          ? 'Đang đổi...'
                          : cameraFacing === 'user'
                            ? 'Cam sau'
                            : 'Cam trước'}
                      </span>
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {showFlash && (
                    <motion.div
                      initial={{ opacity: 0.95 }}
                      animate={{ opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="pointer-events-none absolute inset-0 bg-white"
                    />
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {countdown !== null && (
                    <motion.div
                      key={countdown}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 font-geo text-[60px] font-extralight text-white drop-shadow-lg"
                    >
                      {countdown}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between gap-2 bg-obsidian/92 px-3 py-2 text-white">
                <span className="font-geo text-[9.5px] tracking-[0.16em] text-champagne-soft uppercase tabular-nums">
                  Đã chụp {filledCount}/{activeLayout.count}
                </span>
                <div className="flex items-center gap-1.5">
                  {filledCount > 0 && (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="cursor-pointer rounded-full border border-white/25 px-3 py-1 text-[10.5px] font-medium text-white/90 hover:bg-white/10"
                    >
                      Xem khung
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCaptureWithCountdown}
                    disabled={countdown !== null}
                    className="cursor-pointer rounded-full bg-champagne px-3.5 py-1 font-geo text-[10px] font-medium tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {countdown !== null ? 'Chuẩn bị...' : 'Chụp (3s)'}
                  </button>
                </div>
              </div>
            </div>

            {/* Compact captured-slot thumbnails while camera is open */}
            {filledCount > 0 && (
              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                {visiblePhotos.map((shot, idx) => (
                  <div
                    key={`cam-slot-${idx}`}
                    className="relative h-10 w-10 overflow-hidden rounded-[6px] border border-ink/12 bg-canvas"
                  >
                    {shot ? (
                      <>
                        <img
                          src={shot}
                          alt={`Ảnh ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleClearSlot(idx)}
                          aria-label={`Chụp lại ô ${idx + 1}`}
                          className="absolute top-0.5 right-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </>
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-geo text-[9.5px] text-muted/50">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live WYSIWYG Printed Photobooth Preview (stays mounted cleanly when camera toggles) */}
          <div className={isCameraActive ? 'hidden' : 'block'}>
            {/* Compact Top Stage Status Strip */}
            <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-ink/8 bg-canvas/90 px-2.5 py-0.5">
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: activeFrameSpec.swatchBg,
                    borderColor: activeFrameSpec.swatchAccent,
                  }}
                  className="h-2.5 w-2.5 shrink-0 rounded-full border"
                />
                <span className="truncate text-[10.5px] font-medium text-ink">
                  {activeFrameSpec.label}
                </span>
                <span className="font-geo text-[9.5px] text-muted tabular-nums">
                  · {activeFrameIndex + 1}/{PHOTOBOOTH_FRAMES.length}
                </span>
              </div>

              <button
                type="button"
                onClick={handleOpenZoomPreview}
                aria-label="Phóng to xem khung ảnh rõ hơn"
                title="Xem phóng to"
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-canvas/90 text-muted transition-colors hover:border-obsidian hover:text-ink"
              >
                <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Preview Canvas with Quick Left/Right Frame-Flip Arrows */}
            <div className="relative flex min-h-[296px] items-center justify-center px-9">
              <button
                type="button"
                onClick={() => stepFrame(-1)}
                aria-label="Mẫu khung trước"
                className="absolute top-1/2 left-0 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-canvas/95 text-ink shadow-xs transition-all hover:border-obsidian active:scale-92"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
              </button>

              <motion.div
                key={`${layoutKey}-${frameKey}`}
                initial={{ opacity: 0.78, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE_CINEMA }}
                style={{ width: `${stageWidthPx}px` }}
                className="relative max-w-full"
              >
                <div
                  className="relative w-full drop-shadow-[0_18px_30px_rgba(26,27,30,0.22)]"
                  style={{
                    aspectRatio: `${activeGeo.canvasW} / ${activeGeo.canvasH}`,
                  }}
                >
                  <canvas
                    ref={previewCanvasRef}
                    aria-label={`Bản xem trước khung Photobooth ${activeLayout.label}`}
                    className="block h-full w-full rounded-[5px]"
                  />

                  {/* Interactive overlay buttons aligned 1:1 with canvas photo slot geometry */}
                  {activeGeo.slots.map((slot) => {
                    const hasPhoto = Boolean(photos[slot.index])
                    return (
                      <div
                        key={`slot-hit-${slot.index}`}
                        style={{
                          left: `${(slot.x / activeGeo.canvasW) * 100}%`,
                          top: `${(slot.y / activeGeo.canvasH) * 100}%`,
                          width: `${(slot.w / activeGeo.canvasW) * 100}%`,
                          height: `${(slot.h / activeGeo.canvasH) * 100}%`,
                        }}
                        className="absolute"
                      >
                        {!hasPhoto ? (
                          <button
                            type="button"
                            onClick={() => openFilePickerForSlot(slot.index)}
                            aria-label={`Thêm ảnh vào khung ${slot.index + 1}`}
                            className="h-full w-full cursor-pointer rounded-[3px] bg-transparent transition-colors hover:bg-black/5"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleClearSlot(slot.index)}
                            aria-label={`Xóa ảnh khung ${slot.index + 1}`}
                            className="absolute top-1 right-1 flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white shadow-sm transition-transform hover:scale-105 hover:bg-black"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </motion.div>

              <button
                type="button"
                onClick={() => stepFrame(1)}
                aria-label="Mẫu khung tiếp theo"
                className="absolute top-1/2 right-0 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-canvas/95 text-ink shadow-xs transition-all hover:border-obsidian active:scale-92"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            {filledCount === 0 && (
              <p className="mt-2 text-[10.5px] font-light text-muted/80">
                Chạm trực tiếp vào từng ô trống để chèn ảnh hoặc bấm{' '}
                <button
                  type="button"
                  onClick={handleFillSamplePhotos}
                  className="cursor-pointer font-medium text-champagne underline underline-offset-2"
                >
                  Ảnh mẫu
                </button>{' '}
                xem thử
              </p>
            )}
          </div>
        </div>

        {/* Row 3: Compact 4-Tab Thumb Dock directly below the preview (zero scrolling!) */}
        <div className="mt-3 rounded-[12px] border border-ink/8 bg-alabaster/65 p-2 text-left">
          <div
            role="tablist"
            aria-label="Tùy chỉnh Photobooth"
            className="grid grid-cols-4 gap-1 rounded-[9px] bg-ink/[0.045] p-1"
          >
            {(
              [
                {
                  key: 'frame',
                  label: 'Khung',
                  icon: (
                    <Frame className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                  ),
                },
                {
                  key: 'layout',
                  label: SHORT_LAYOUT_LABELS[layoutKey],
                  icon: (
                    <LayoutGrid className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                  ),
                },
                {
                  key: 'filter',
                  label: 'Màu',
                  icon: (
                    <SlidersHorizontal
                      className="h-3 w-3 shrink-0"
                      strokeWidth={1.8}
                    />
                  ),
                },
                {
                  key: 'caption',
                  label: 'Chữ',
                  icon: <Type className="h-3 w-3 shrink-0" strokeWidth={1.8} />,
                },
              ] as const
            ).map((tab) => {
              const active = activeToolTab === tab.key
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    playQuietPress()
                    setActiveToolTab(tab.key)
                  }}
                  className={`relative flex cursor-pointer items-center justify-center gap-1 rounded-[7px] px-1.5 py-1.5 text-[11px] font-medium transition-all ${
                    active
                      ? 'bg-obsidian text-white shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                  {tab.key === 'caption' && customCaption.trim().length > 0 && (
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-champagne-soft' : 'bg-accent-wine'
                      }`}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Active Compact Tray Content */}
          <div className="mt-2">
            {activeToolTab === 'frame' && (
              <div>
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {PHOTOBOOTH_FRAMES.map((frame) => {
                    const active = frameKey === frame.key
                    return (
                      <button
                        key={frame.key}
                        type="button"
                        onClick={() => {
                          playQuietPress()
                          setFrameKey(frame.key)
                        }}
                        aria-pressed={active}
                        className={`flex w-[76px] shrink-0 cursor-pointer flex-col items-center rounded-[9px] border px-1.5 py-1.5 transition-all ${
                          active
                            ? 'border-obsidian bg-canvas shadow-xs ring-1 ring-obsidian/15'
                            : 'border-ink/10 bg-canvas/70 hover:border-champagne'
                        }`}
                      >
                        {/* Miniature visual frame preview silhouette */}
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor: frame.swatchBg,
                            borderColor: frame.swatchAccent,
                          }}
                          className="relative flex h-9 w-7 flex-col justify-between rounded-[4px] border-[1.5px] p-[3px] shadow-inner"
                        >
                          <span className="grid flex-1 grid-cols-2 gap-[2px]">
                            <span className="rounded-[1px] bg-white/85" />
                            <span className="rounded-[1px] bg-white/85" />
                            <span className="rounded-[1px] bg-white/85" />
                            <span className="rounded-[1px] bg-white/85" />
                          </span>
                          <span
                            style={{ backgroundColor: frame.swatchAccent }}
                            className="mx-auto mt-[2px] h-[2.5px] w-3 rounded-full"
                          />
                        </span>
                        <span
                          className={`mt-1 w-full truncate text-center text-[10px] leading-tight ${
                            active ? 'font-semibold text-ink' : 'font-normal text-muted'
                          }`}
                        >
                          {SHORT_FRAME_LABELS[frame.key]}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Live-synced 1-line Spotify track switcher when Spotify frame is selected */}
                {frameKey === 'spotify-2026' &&
                  allTracks &&
                  allTracks.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 border-t border-ink/8 pt-2">
                      <Music
                        className="h-3.5 w-3.5 shrink-0 text-[#1DB954]"
                        strokeWidth={2}
                      />
                      <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
                        {allTracks.map((track) => {
                          const isSelected = currentTrack?.id === track.id
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => onSelectTrack?.(track.id)}
                              aria-pressed={isSelected}
                              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] transition-all ${
                                isSelected
                                  ? 'border-obsidian bg-obsidian font-medium text-white'
                                  : 'border-ink/12 bg-canvas text-muted hover:border-champagne hover:text-ink'
                              }`}
                            >
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-[#1DB954]"
                                />
                              )}
                              <span>{track.title}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {activeToolTab === 'layout' && (
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                {PHOTOBOOTH_LAYOUTS.map((item) => {
                  const active = layoutKey === item.key
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        playQuietPress()
                        setLayoutKey(item.key)
                      }}
                      aria-pressed={active}
                      className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-[9px] border px-2.5 py-1.5 text-left transition-all ${
                        active
                          ? 'border-obsidian bg-obsidian text-white shadow-xs'
                          : 'border-ink/10 bg-canvas text-ink hover:border-champagne'
                      }`}
                    >
                      <LayoutMiniIcon
                        cols={item.cols}
                        rows={item.rows}
                        active={active}
                      />
                      <div className="leading-tight">
                        <p className="text-[11px] font-medium">{item.label}</p>
                        <p
                          className={`mt-0.5 text-[9.5px] ${
                            active ? 'text-champagne-soft/85' : 'text-muted'
                          }`}
                        >
                          {item.sublabel}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {activeToolTab === 'filter' && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 py-0.5">
                {FILM_FILTER_OPTIONS.map((opt) => {
                  const active = filterKey === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        playQuietPress()
                        setFilterKey(opt.key)
                      }}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-obsidian text-champagne-soft'
                          : 'border border-ink/12 bg-canvas text-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => {
                    playQuietPress()
                    setShowFilmDateStamp((prev) => !prev)
                  }}
                  aria-pressed={showFilmDateStamp}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    showFilmDateStamp
                      ? 'border-champagne bg-champagne/18 text-ink'
                      : 'border-ink/12 bg-canvas text-muted hover:text-ink'
                  }`}
                >
                  <CalendarClock
                    className="h-3 w-3 text-champagne"
                    strokeWidth={1.8}
                  />
                  <span>Dấu ngày 35mm</span>
                </button>
              </div>
            )}

            {activeToolTab === 'caption' && (
              <div className="space-y-2">
                <div className="relative">
                  <Type
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-champagne"
                    strokeWidth={1.7}
                  />
                  <input
                    type="text"
                    maxLength={36}
                    value={customCaption}
                    onChange={(e) => setCustomCaption(e.target.value)}
                    placeholder="Viết dòng chữ in lên khung ảnh..."
                    aria-label="Dòng chữ in lên khung photobooth"
                    className="w-full rounded-full border border-ink/12 bg-canvas py-1.5 pr-8 pl-8 text-[12px] text-ink placeholder:text-muted/60 focus:border-champagne focus:outline-none"
                  />
                  {customCaption && (
                    <button
                      type="button"
                      onClick={() => setCustomCaption('')}
                      aria-label="Xóa dòng chữ"
                      className="absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {QUICK_BOOTH_CAPTIONS.map((chip) => {
                    const active = customCaption === chip
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setCustomCaption(active ? '' : chip)}
                        className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] transition-colors ${
                          active
                            ? 'border-obsidian bg-obsidian text-white'
                            : 'border-ink/10 bg-canvas text-muted hover:border-champagne hover:text-ink'
                        }`}
                      >
                        {chip}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Row 4: Clean Dual Action Footer inside the Studio Card */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handlePublishToGallery()}
            disabled={
              isPublishing ||
              (gallerySettings.uploadsOpen &&
                deviceQuota !== null &&
                deviceQuota.remainingCount <= 0)
            }
            className="cta-sheen inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-accent-wine px-3 py-2.5 font-geo text-[10px] font-medium tracking-[0.14em] text-white uppercase shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send
              className="h-3.5 w-3.5 text-champagne-soft"
              strokeWidth={1.8}
            />
            <span>
              {isPublishing
                ? 'Đang đăng...'
                : gallerySettings.uploadsOpen &&
                    deviceQuota !== null &&
                    deviceQuota.remainingCount <= 0
                  ? 'Đã đủ 10/10 ảnh'
                  : 'Đăng Kho Ảnh'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadStrip}
            disabled={filledCount === 0 || isExporting}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-obsidian px-3 py-2.5 font-geo text-[10px] font-medium tracking-[0.14em] text-white uppercase shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Download
              className="h-3.5 w-3.5 text-champagne-soft"
              strokeWidth={1.75}
            />
            <span>{isExporting ? 'Đang xuất...' : 'Tải ảnh về máy'}</span>
          </button>
        </div>

        {gallerySettings.uploadsOpen && deviceQuota && (
          <p className="mt-2 text-center text-[10.5px] font-light text-muted tabular-nums">
            {deviceQuota.remainingCount > 0
              ? `Mỗi thiết bị đăng tối đa ${deviceQuota.maxPerDevice} ảnh · Còn ${deviceQuota.remainingCount}/${deviceQuota.maxPerDevice} lượt`
              : `Thiết bị này đã đăng đủ ${deviceQuota.maxPerDevice}/${deviceQuota.maxPerDevice} ảnh · Bạn vẫn tải về máy thoải mái`}
          </p>
        )}
      </div>

      {publishNotice && (
        <div
          role="status"
          className="mx-auto mt-3.5 flex max-w-[340px] flex-col items-center gap-1.5 rounded-[10px] border border-champagne/45 bg-canvas px-4 py-3 text-[12px] text-ink shadow-sm"
        >
          <div className="flex items-center gap-1.5 font-medium text-accent-wine">
            <Check className="h-4 w-4 shrink-0" />
            <span>{publishNotice}</span>
          </div>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('shared-photobooth-wall')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="cursor-pointer text-[11.5px] font-medium text-champagne underline underline-offset-4 hover:text-ink"
          >
            Xem ảnh vừa đăng trong Kho Ảnh Chung ↓
          </button>
        </div>
      )}

      {publishError && (
        <p className="mx-auto mt-3 max-w-[330px] rounded-[8px] border border-accent-wine/20 bg-canvas px-3.5 py-2 text-[11.5px] text-accent-wine">
          {publishError}
        </p>
      )}

      {/* Full-Size Crisp Photobooth Zoom Preview Lightbox */}
      <AnimatePresence>
        {zoomPreviewUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Xem phóng to khung ảnh Photobooth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setZoomPreviewUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[360px] flex-col items-center"
            >
              <div className="mb-3 flex w-full items-center justify-between px-1 text-white">
                <span className="font-geo text-[10.5px] font-medium tracking-[0.2em] text-champagne-soft uppercase">
                  {activeFrameSpec.label} · {activeLayout.label}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomPreviewUrl(null)}
                  aria-label="Đóng xem phóng to"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              <img
                src={zoomPreviewUrl}
                alt={`Khung ảnh ${activeFrameSpec.label}`}
                className="max-h-[72dvh] w-auto rounded-[8px] object-contain shadow-2xl"
              />

              {filledCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoomPreviewUrl(null)
                    void handleDownloadStrip()
                  }}
                  className="cta-sheen mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-champagne px-5 py-2.5 font-geo text-[10.5px] font-medium tracking-[0.16em] text-white uppercase shadow-lg"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>Tải ảnh sắc nét về máy</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warm Graduation-Day Promise Modal when guest taps "Đăng lên Kho Ảnh" before the ceremony */}
      <AnimatePresence>
        {showLockedModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Hẹn ngày tốt nghiệp chụp cùng nhau"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setShowLockedModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[356px] overflow-hidden rounded-[16px] border border-champagne/30 bg-canvas px-6 pt-7 pb-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setShowLockedModal(false)}
                aria-label="Đóng thông báo"
                className="absolute top-3.5 right-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-alabaster text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-alabaster ring-1 ring-champagne/30">
                <img
                  src="/assets/stickers/booth-bear.png"
                  alt=""
                  className="h-12 w-auto object-contain"
                />
              </div>

              <p className="mt-3.5 font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne uppercase">
                KHO ẢNH KỶ YẾU CHUNG
              </p>
              <h3 className="mt-1 font-serif text-[25px] leading-snug font-light text-ink">
                Hẹn ngày tốt nghiệp nhé!
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed font-light text-muted">
                {gallerySettings.closedNotice}
              </p>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-alabaster px-3.5 py-1.5 font-geo text-[10.5px] font-medium text-ink">
                <Sparkles className="h-3 w-3 text-champagne" />
                <span>
                  {config.dateDisplay} · {config.venueName}
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                {filledCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowLockedModal(false)
                      void handleDownloadStrip()
                    }}
                    className="cta-sheen inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-obsidian py-2.5 font-geo text-[10.5px] font-medium tracking-[0.16em] text-white uppercase hover:opacity-92"
                  >
                    <Download className="h-3.5 w-3.5 text-champagne-soft" />
                    <span>Tải ảnh này về máy trước</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowLockedModal(false)}
                  className={`w-full cursor-pointer rounded-full py-2.5 text-[12px] font-medium transition-colors ${
                    filledCount > 0
                      ? 'border border-ink/15 bg-canvas text-muted hover:border-ink hover:text-ink'
                      : 'bg-obsidian text-white hover:opacity-92'
                  }`}
                >
                  Hẹn gặp hôm đó nha
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
