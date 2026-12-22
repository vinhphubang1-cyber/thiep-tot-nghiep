import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Camera,
  Download,
  FlipHorizontal2,
  ImagePlus,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { fireChampagneBurst } from '../utils/confetti'
import { playCameraShutter, playRevealChime } from '../utils/soundEffects'

interface PhotoboothStudioProps {
  guestName: string
}

type FilmFilterKey = 'kodak' | 'bw' | 'studio'
type StripThemeKey = 'obsidian' | 'ivory'
type CameraFacing = 'user' | 'environment'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

const FILTER_OPTIONS: {
  key: FilmFilterKey
  label: string
  cssFilter: string
}[] = [
  {
    key: 'kodak',
    label: 'Kodak Warm',
    cssFilter: 'contrast(1.06) saturate(1.12) sepia(0.16)',
  },
  {
    key: 'bw',
    label: 'Đen Trắng',
    cssFilter: 'grayscale(1) contrast(1.14) brightness(1.02)',
  },
  {
    key: 'studio',
    label: 'Sáng Trong',
    cssFilter: 'brightness(1.05) contrast(1.03) saturate(0.94)',
  },
]

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = dw / dh
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / boxRatio
    sy = (img.naturalHeight - sh) / 2
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

/**
 * Mini Korean 3-Cut Graduation Film Photobooth running 100% in the browser:
 * - Live Camera capture with 3-2-1 countdown, white studio flash & 35mm shutter sound
 * - Instant upload from photo library OR 1-tap sample strip preview
 * - 3 curated film filters (Kodak Warm / Editorial B&W / Studio Clean) + 2 strip frames
 * - High-resolution 900x2160 PNG 3-Cut Story download
 */
export function PhotoboothStudio({ guestName }: PhotoboothStudioProps) {
  const { config } = useInvitationConfig()
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null])
  const [filterKey, setFilterKey] = useState<FilmFilterKey>('kodak')
  const [stripTheme, setStripTheme] = useState<StripThemeKey>('obsidian')
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user')
  const [isMirrored, setIsMirrored] = useState(true)
  const [isSwitchingCamera, setIsSwitchingCamera] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [countdown, setCountdown] = useState<number | null>(null)
  const [showFlash, setShowFlash] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const countdownTimerRef = useRef<number | null>(null)

  const activeFilter =
    FILTER_OPTIONS.find((item) => item.key === filterKey) ?? FILTER_OPTIONS[0]

  const filledCount = photos.filter(Boolean).length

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

  // Pre-configure inline playback attributes on the always-mounted <video> node before any stream starts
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

  // Watchdog: keeps iOS Safari / Zalo in-app WKWebView live preview from freezing if OS pauses video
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

      // Release existing camera tracks first so iOS Safari & Android Chrome can switch cleanly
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
          // Secondary attempt via deviceId enumeration for mobile webviews that reject exact facingMode
          try {
            const devices = await navigator.mediaDevices.enumerateDevices()
            const videoInputs = devices.filter((d) => d.kind === 'videoinput')
            const preferredRegex =
              targetFacing === 'environment'
                ? /back|rear|environment|sau/i
                : /front|user|trước|selfie/i
            const alternate =
              videoInputs.find(
                (d) => d.deviceId !== currentDeviceId && preferredRegex.test(d.label),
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

          // Device likely has only a single camera (e.g. desktop webcam); reopen previous camera cleanly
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
            // Fall through to generic permission error below
          }
        }
        setIsCameraActive(false)
        setCameraError(
          'Không thể truy cập camera. Hãy cấp quyền hoặc bấm "Chọn ảnh từ máy" để ghép dải ảnh ngay nhé.',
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
    const w = 720
    const h = 540
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Match live mirror state (default: mirrored for front selfie cam, normal for rear cam)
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

    setPhotos((prev) => {
      const next = [...prev]
      const emptyIdx = next.findIndex((item) => item === null)
      const targetIdx = emptyIdx === -1 ? 2 : emptyIdx
      next[targetIdx] = snapshot
      if (next.every(Boolean)) {
        window.setTimeout(() => {
          stopCamera()
          playRevealChime()
        }, 280)
      }
      return next
    })
  }, [isMirrored, stopCamera])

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

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 3)
    if (files.length === 0) return

    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : null
        if (!result) return
        setPhotos((prev) => {
          const next = [...prev]
          const emptyIdx = next.findIndex((item) => item === null)
          const idx = emptyIdx === -1 ? next.length - 1 : emptyIdx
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
    setPhotos(config.lookbookGallery.slice(0, 3).map((frame) => frame.src))
  }

  const handleClearSlot = (idx: number) => {
    setPhotos((prev) => prev.map((item, i) => (i === idx ? null : item)))
  }

  const handleResetAll = () => {
    stopCamera()
    setPhotos([null, null, null])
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

      const width = 900
      const height = 2160
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const isDark = stripTheme === 'obsidian'
      ctx.fillStyle = isDark ? '#1A1B1E' : '#FFFFFF'
      ctx.fillRect(0, 0, width, height)

      // Outer subtle border on ivory strip
      if (!isDark) {
        ctx.strokeStyle = 'rgba(30, 31, 35, 0.12)'
        ctx.lineWidth = 4
        ctx.strokeRect(2, 2, width - 4, height - 4)
      }

      // Top Editorial Strip Header
      ctx.textAlign = 'center'
      ctx.fillStyle = isDark ? '#E8D9BF' : '#B89768'
      ctx.font = '500 22px "Manrope", sans-serif'
      ctx.fillText('CLASS OF 2026  ·  GRADUATION BOOTH', width / 2, 92)

      // 3 Stacked 4:3 Frames
      const padX = 64
      const frameW = width - padX * 2
      const frameH = Math.round((frameW * 3) / 4) // 579px
      const gapY = 34
      const startY = 136

      const loaded = await Promise.all(
        photos.map((src) => (src ? loadImageElement(src) : Promise.resolve(null))),
      )

      loaded.forEach((img, idx) => {
        const y = startY + idx * (frameH + gapY)
        ctx.save()
        ctx.fillStyle = isDark ? '#111215' : '#F4F1EC'
        ctx.fillRect(padX, y, frameW, frameH)

        if (img) {
          ctx.filter = activeFilter.cssFilter
          drawCoverImage(ctx, img, padX, y, frameW, frameH)
          ctx.filter = 'none'
        } else {
          ctx.fillStyle = isDark
            ? 'rgba(232,217,191,0.45)'
            : 'rgba(110,112,118,0.5)'
          ctx.font = '400 24px "Manrope", sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(`FRAME 0${idx + 1}`, width / 2, y + frameH / 2)
        }
        ctx.restore()
      })

      // Bottom Strip Editorial Lockup
      const footerY = startY + 3 * frameH + 2 * gapY + 86
      ctx.textAlign = 'center'
      ctx.fillStyle = isDark ? '#E8D9BF' : '#B89768'
      ctx.font = '400 84px "Great Vibes", cursive'
      ctx.fillText(config.scriptTitle, width / 2, footerY)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#1E1F23'
      ctx.font = 'italic 300 32px "Newsreader", Georgia, serif'
      ctx.fillText(guestName, width / 2, footerY + 52)

      ctx.fillStyle = isDark
        ? 'rgba(255, 255, 255, 0.58)'
        : 'rgba(110, 112, 118, 0.85)'
      ctx.font = '500 20px "Manrope", sans-serif'
      ctx.fillText(
        `${config.dateDots}  ·  ${config.university.toUpperCase()}`,
        width / 2,
        footerY + 96,
      )

      await new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            resolve()
            return
          }
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = 'photobooth-le-tot-nghiep-2027.png'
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
      aria-label="Trạm chụp ảnh Photobooth tốt nghiệp 3 khung"
      className="relative overflow-hidden bg-alabaster px-6 py-16 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          3-CUT FILM BOOTH
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          Photobooth Kỷ Yếu Mini
        </h2>
        <p className="mx-auto mt-1.5 max-w-[310px] text-[12.5px] leading-relaxed font-light text-muted">
          Chụp nhanh bằng camera hoặc chọn 3 ảnh để ghép dải phim kỷ niệm lưu về
          đăng Story
        </p>
      </motion.header>

      {/* Studio Control Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={isCameraActive ? stopCamera : handleOpenCamera}
          className="cta-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-4 py-2 text-[11.5px] font-medium text-white shadow-sm transition-opacity hover:opacity-92"
        >
          <Camera className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
          <span>{isCameraActive ? 'Tắt camera' : 'Mở camera chụp'}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-canvas px-4 py-2 text-[11.5px] font-medium text-ink transition-colors hover:border-ink"
        >
          <ImagePlus className="h-3.5 w-3.5 text-champagne" strokeWidth={1.7} />
          <span>Chọn ảnh từ máy</span>
        </button>

        {filledCount === 0 && (
          <button
            type="button"
            onClick={handleFillSamplePhotos}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-canvas px-3.5 py-2 text-[11.5px] font-medium text-champagne transition-colors hover:border-champagne"
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.7} />
            <span>Thử ảnh mẫu</span>
          </button>
        )}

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
        <p className="mx-auto mt-3 max-w-[320px] rounded-[8px] border border-accent-wine/20 bg-canvas px-3.5 py-2 text-[11.5px] leading-relaxed text-accent-wine">
          {cameraError}
        </p>
      )}

      {/* Live Camera Viewfinder (always mounted so iOS/Zalo WKWebView honors inline playback before stream attaches) */}
      <div className={isCameraActive ? 'mt-5 block' : 'hidden'}>
        <div className="relative mx-auto overflow-hidden rounded-[10px] border border-ink/15 bg-black shadow-lg">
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

            {/* Top Viewfinder Bar: Active Lens Label + Mirror Toggle + Front/Back Switcher */}
            <div className="pointer-events-none absolute inset-x-0 top-2.5 flex items-center justify-between gap-2 px-3">
              <span className="rounded-full bg-obsidian/65 px-2.5 py-1 font-geo text-[9.5px] font-medium tracking-[0.14em] text-champagne-soft uppercase backdrop-blur-md">
                {cameraFacing === 'user' ? 'Cam trước' : 'Cam sau'}
              </span>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsMirrored((prev) => !prev)}
                  disabled={countdown !== null}
                  aria-label="Lật gương khung hình camera"
                  title="Lật gương"
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-md transition-colors disabled:opacity-50 ${
                    isMirrored
                      ? 'border-champagne-soft/45 bg-obsidian/80 text-champagne-soft'
                      : 'border-white/25 bg-obsidian/65 text-white/90 hover:bg-obsidian/85'
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" strokeWidth={1.7} />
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-obsidian/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-obsidian/90 disabled:opacity-50"
                >
                  <SwitchCamera
                    className="h-3.5 w-3.5 text-champagne-soft"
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

            {/* White camera shutter flash */}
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

            {/* 3-2-1 Countdown Overlay */}
            <AnimatePresence>
              {countdown !== null && (
                <motion.div
                  key={countdown}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 font-geo text-[64px] font-extralight text-white drop-shadow-lg"
                >
                  {countdown}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between bg-obsidian/90 px-4 py-2.5 text-white">
            <span className="font-geo text-[10px] tracking-[0.18em] text-champagne-soft uppercase tabular-nums">
              Đã chụp {filledCount} / 3 khung
            </span>
            <button
              type="button"
              onClick={handleCaptureWithCountdown}
              disabled={countdown !== null}
              className="cursor-pointer rounded-full bg-champagne px-4 py-1.5 font-geo text-[10.5px] font-medium tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {countdown !== null ? 'Chuẩn bị...' : 'Chụp (3 giây)'}
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Strip Frame Controls */}
      <div className="mt-5 flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filterKey === opt.key
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilterKey(opt.key)}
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
        </div>

        <button
          type="button"
          onClick={() =>
            setStripTheme((prev) =>
              prev === 'obsidian' ? 'ivory' : 'obsidian',
            )
          }
          className="cursor-pointer rounded-full border border-ink/15 bg-canvas px-3.5 py-1 text-[11px] font-medium text-ink transition-colors hover:border-champagne"
        >
          Viền dải ảnh: {stripTheme === 'obsidian' ? 'Đen nhám' : 'Trắng ngà'}
        </button>
      </div>

      {/* Live 3-Cut Korean Film Strip Preview */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className={`mx-auto mt-6 w-[236px] rounded-[6px] p-3.5 shadow-[0_22px_46px_-18px_rgba(26,27,30,0.34)] transition-colors ${
          stripTheme === 'obsidian'
            ? 'bg-obsidian text-white'
            : 'border border-ink/10 bg-canvas text-ink'
        }`}
      >
        <p
          className={`mb-2.5 font-geo text-[7.5px] font-medium tracking-[0.26em] uppercase ${
            stripTheme === 'obsidian' ? 'text-champagne-soft/85' : 'text-champagne'
          }`}
        >
          CLASS OF 2026 · 3-CUT
        </p>

        <div className="space-y-2">
          {photos.map((src, idx) => (
            <div
              key={`booth-slot-${idx}`}
              className={`group relative aspect-[4/3] w-full overflow-hidden rounded-[2px] ${
                stripTheme === 'obsidian' ? 'bg-white/[0.06]' : 'bg-alabaster'
              }`}
            >
              {src ? (
                <>
                  <img
                    src={src}
                    alt={`Khung ảnh Photobooth ${idx + 1}`}
                    style={{ filter: activeFilter.cssFilter }}
                    className="h-full w-full object-cover object-center transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleClearSlot(idx)}
                    aria-label={`Xóa khung ảnh ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white opacity-85 transition-opacity hover:bg-black hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-[10px] font-light opacity-60 transition-opacity hover:opacity-95"
                >
                  <span className="font-geo text-[9px] tracking-[0.2em]">
                    0{idx + 1}
                  </span>
                  <span>Chạm để thêm ảnh</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3.5 text-center">
          <p
            className={`font-script text-[28px] leading-[0.82] ${
              stripTheme === 'obsidian' ? 'text-champagne-soft' : 'text-champagne'
            }`}
          >
            {config.scriptTitle}
          </p>
          <p className="mt-1 font-serif text-[12px] font-light italic">
            {guestName}
          </p>
          <p
            className={`mt-0.5 font-geo text-[7.5px] tracking-[0.22em] uppercase ${
              stripTheme === 'obsidian' ? 'text-white/50' : 'text-muted'
            }`}
          >
            {config.dateDots}
          </p>
        </div>
      </motion.div>

      {/* Download / Reset Actions */}
      <div className="mt-5 flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleDownloadStrip}
          disabled={filledCount === 0 || isExporting}
          className="cta-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-5 py-2.5 font-geo text-[10.5px] font-medium tracking-[0.16em] text-white uppercase shadow-md transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Download className="h-3.5 w-3.5 text-champagne-soft" strokeWidth={1.7} />
          <span>
            {isExporting ? 'Đang xuất dải ảnh...' : 'Tải dải ảnh (.PNG)'}
          </span>
        </button>

        {filledCount > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3.5 py-2.5 text-[11.5px] font-medium text-muted transition-colors hover:border-ink hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Làm lại</span>
          </button>
        )}
      </div>
    </section>
  )
}
