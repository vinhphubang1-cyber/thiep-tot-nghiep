import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  ClipboardPaste,
  Download,
  Link2,
  LockOpen,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  BOUQUET_SLOTS,
  REQUIRED_FLOWER_COUNT,
  THANK_YOU_ASSETS,
  WATERCOLOR_FLOWERS,
  type WatercolorFlower,
} from '../data/thankYouFlowers'
import { useBackgroundAudio } from '../hooks/useBackgroundAudio'
import {
  lookupThankYouGuestByCode,
  verifyGuestInvite,
} from '../lib/rsvpApi'
import { FlowerBloomCurtain } from './FlowerBloomCurtain'
import {
  getInviteContextFromUrl,
  parseInviteToParam,
} from '../utils/inviteLink'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playQuietPress } from '../utils/soundEffects'
import { exportThankYouKeepsakePng } from '../utils/thankYouCanvas'

const EASE_SOFT = [0.22, 1, 0.36, 1] as const

type ThankYouStage = 'gate' | 'welcome' | 'choose' | 'bouquet' | 'letter'
type BloomCurtainPhase = 'idle' | 'blooming' | 'parting'

function personalizeLetterTemplate(template: string, guestName: string): string {
  const safeGuest = guestName.trim() || 'bạn thân mến'
  if (/\{ten\}/i.test(template)) {
    return template.replace(/\{ten\}/gi, safeGuest)
  }
  return template
}

function getQueryCodeParam(): string {
  if (typeof window === 'undefined') return ''
  return (new URLSearchParams(window.location.search).get('code') ?? '').trim()
}

/**
 * Extracts a guest's 5-char invite code (and optional name slug) from whatever they paste:
 * - A full personalized invitation URL (`https://pbv-graduation.vercel.app/?to=Anh-Thu-49rs1`)
 * - The entire copied Messenger/Zalo invitation message containing that link
 * - A domain-less link or bare slug (`Anh-Thu-49rs1`)
 * - Backward-compatible 5-character code (`49rs1`)
 */
function extractInviteFromPastedText(raw: string): {
  inviteCode: string
  guestSlug: string
} {
  const trimmed = raw.trim()
  if (!trimmed) return { inviteCode: '', guestSlug: '' }

  // 1. Scan any http(s) URL inside pasted text (works even if guest copied the whole message!)
  const urlMatches = trimmed.match(/https?:\/\/[^\s<>"')]+/gi) ?? []
  for (const candidate of urlMatches) {
    const cleanCandidate = candidate.replace(/[.,!?;:]+$/, '')
    try {
      const parsedUrl = new URL(cleanCandidate)
      const toParam = parsedUrl.searchParams.get('to')
      if (toParam) {
        const parsed = parseInviteToParam(toParam)
        if (parsed.inviteCode) {
          return {
            inviteCode: parsed.inviteCode,
            guestSlug: parsed.guestName,
          }
        }
      }
      const codeParam = (parsedUrl.searchParams.get('code') ?? '').trim()
      if (/^[A-Za-z0-9]{5}$/.test(codeParam)) {
        return { inviteCode: codeParam, guestSlug: '' }
      }
    } catch {
      // Try next URL candidate
    }
  }

  // 2. Fallback: raw query fragment without protocol (e.g. `pbv-graduation.vercel.app/?to=Anh-Thu-49rs1`)
  const toQueryMatch = trimmed.match(/[?&]to=([^&#\s]+)/i)
  if (toQueryMatch?.[1]) {
    const rawParam = toQueryMatch[1].replace(/[.,!?;:]+$/, '')
    try {
      const decoded = decodeURIComponent(rawParam.replace(/\+/g, ' '))
      const parsed = parseInviteToParam(decoded)
      if (parsed.inviteCode) {
        return {
          inviteCode: parsed.inviteCode,
          guestSlug: parsed.guestName,
        }
      }
    } catch {
      const parsed = parseInviteToParam(rawParam)
      if (parsed.inviteCode) {
        return {
          inviteCode: parsed.inviteCode,
          guestSlug: parsed.guestName,
        }
      }
    }
  }

  // 3. Bare slug like `Anh-Thu-49rs1`
  const bareParsed = parseInviteToParam(trimmed)
  if (bareParsed.inviteCode) {
    return {
      inviteCode: bareParsed.inviteCode,
      guestSlug: bareParsed.guestName,
    }
  }

  // 4. Backward-compatible fallback: direct 5-character code (`49rs1`)
  const alnum = trimmed.replace(/[^A-Za-z0-9]/g, '')
  if (trimmed.length <= 8 && alnum.length === 5) {
    return { inviteCode: alnum, guestSlug: '' }
  }

  return { inviteCode: '', guestSlug: '' }
}

export function ThankYouExperience() {
  const { config } = useInvitationConfig()
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

  const initialTo = useMemo(() => getInviteContextFromUrl(), [])
  const initialQueryCode = useMemo(() => getQueryCodeParam(), [])

  const [stage, setStage] = useState<ThankYouStage>('gate')
  const [isAutoVerifying, setIsAutoVerifying] = useState<boolean>(() =>
    Boolean(
      (initialTo.guestName && initialTo.inviteCode) ||
        /^[A-Za-z0-9]{5}$/.test(initialQueryCode),
    ),
  )
  const [guestName, setGuestName] = useState<string>('')
  const [codeInput, setCodeInput] = useState<string>('')
  const [manualNameInput, setManualNameInput] = useState<string>('')
  const [useManualName, setUseManualName] = useState(false)
  const [isCheckingCode, setIsCheckingCode] = useState(false)
  const [gateError, setGateError] = useState('')
  const [pasteHint, setPasteHint] = useState('')
  const [shakeKey, setShakeKey] = useState(0)

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bouquetSeed, setBouquetSeed] = useState(1)
  const [bloomPhase, setBloomPhase] = useState<BloomCurtainPhase>('idle')
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null)

  const codeInputRef = useRef<HTMLInputElement | null>(null)
  const bloomTimersRef = useRef<number[]>([])

  useEffect(() => {
    return () => {
      bloomTimersRef.current.forEach((id) => window.clearTimeout(id))
      bloomTimersRef.current = []
    }
  }, [])

  // Preload watercolor botanicals softly in background so flower picker & bouquet bloom with zero flicker
  useEffect(() => {
    const urls = [
      THANK_YOU_ASSETS.meadowSky,
      THANK_YOU_ASSETS.vaseCobalt,
      THANK_YOU_ASSETS.leafEucalyptus,
      THANK_YOU_ASSETS.leafOlive,
      THANK_YOU_ASSETS.envelopeSage,
      ...WATERCOLOR_FLOWERS.map((f) => f.src),
    ]
    urls.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Auto-resolve personalized guest if opened via `/cam-on?to=Name-xxxxx` or `/cam-on?code=xxxxx`
  useEffect(() => {
    let active = true

    const runAutoResolve = async () => {
      if (initialTo.guestName && initialTo.inviteCode) {
        const verified = await verifyGuestInvite(
          initialTo.guestName,
          initialTo.inviteCode,
        )
        if (!active) return
        if (verified.valid && verified.guestName) {
          setGuestName(verified.guestName)
          setStage('welcome')
          setIsAutoVerifying(false)
          return
        }
        // Fallback to code-only lookup in case name slug was altered
        const byCode = await lookupThankYouGuestByCode(initialTo.inviteCode)
        if (!active) return
        if (byCode.valid && byCode.guestName) {
          setGuestName(byCode.guestName)
          setStage('welcome')
          setIsAutoVerifying(false)
          return
        }
        setIsAutoVerifying(false)
        return
      }

      if (/^[A-Za-z0-9]{5}$/.test(initialQueryCode)) {
        const byCode = await lookupThankYouGuestByCode(initialQueryCode)
        if (!active) return
        if (byCode.valid && byCode.guestName) {
          setGuestName(byCode.guestName)
          setStage('welcome')
        }
        setIsAutoVerifying(false)
      }
    }

    if (isAutoVerifying) {
      void runAutoResolve()
    }
    return () => {
      active = false
    }
  }, [initialTo, initialQueryCode, isAutoVerifying])

  // Update document title for `/cam-on`
  useEffect(() => {
    document.title = guestName
      ? `Thiệp Cảm Ơn · Gửi ${guestName} — ${config.graduateName}`
      : `Thiệp Cảm Ơn Lễ Tốt Nghiệp · ${config.graduateName}`
  }, [guestName, config.graduateName])

  const selectedFlowers = useMemo<WatercolorFlower[]>(
    () =>
      selectedIds
        .map((id) => WATERCOLOR_FLOWERS.find((f) => f.id === id))
        .filter((f): f is WatercolorFlower => Boolean(f)),
    [selectedIds],
  )

  const resolvedMessage = useMemo(
    () =>
      personalizeLetterTemplate(
        config.thankYouMessageTemplate,
        guestName || config.defaultGuestName,
      ),
    [config.thankYouMessageTemplate, guestName, config.defaultGuestName],
  )

  const polaroids = useMemo(() => {
    const raw = config.thankYouPolaroids.filter((src) => Boolean(src?.trim()))
    return raw.length > 0
      ? raw.slice(0, 4)
      : [
          config.heroImage,
          config.spreadLeftImage,
          config.spreadRightImage,
          config.closingImage,
        ]
  }, [
    config.thankYouPolaroids,
    config.heroImage,
    config.spreadLeftImage,
    config.spreadRightImage,
    config.closingImage,
  ])

  const triggerShake = () => setShakeKey((k) => k + 1)

  const extractedInvite = useMemo(
    () => extractInviteFromPastedText(codeInput),
    [codeInput],
  )

  const handlePasteLinkFromClipboard = async () => {
    playQuietPress()
    setGateError('')
    setPasteHint('')
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.readText === 'function'
      ) {
        const clipText = await navigator.clipboard.readText()
        if (clipText && clipText.trim()) {
          setCodeInput(clipText.trim())
          return
        }
      }
      codeInputRef.current?.focus()
      setPasteHint('Chạm giữ vào ô phía trên rồi chọn "Dán" nhé.')
    } catch {
      codeInputRef.current?.focus()
      setPasteHint('Chạm giữ vào ô phía trên rồi chọn "Dán" nhé.')
    }
  }

  const handleCodeSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setGateError('')
    setPasteHint('')

    if (useManualName) {
      const cleanName = manualNameInput.trim()
      if (!cleanName) {
        setGateError('Bạn vui lòng nhập tên của mình nhé.')
        triggerShake()
        return
      }
      playQuietPress()
      startAudio()
      setGuestName(cleanName)
      setStage('welcome')
      return
    }

    const { inviteCode, guestSlug } = extractInviteFromPastedText(codeInput)
    if (!inviteCode) {
      setGateError(
        'Chưa thấy link thiệp mời hợp lệ — bạn copy lại link mời riêng (hoặc cả tin nhắn mời) rồi dán vào ô trên nhé.',
      )
      triggerShake()
      return
    }

    setIsCheckingCode(true)
    try {
      if (guestSlug) {
        const verified = await verifyGuestInvite(guestSlug, inviteCode)
        if (verified.valid && verified.guestName) {
          playQuietPress()
          startAudio()
          setGuestName(verified.guestName)
          setStage('welcome')
          return
        }
      }

      const res = await lookupThankYouGuestByCode(inviteCode)
      if (res.rateLimited) {
        setGateError(
          'Bạn thử hơi nhiều lần liên tiếp — đợi vài phút rồi thử lại nhé.',
        )
        triggerShake()
        return
      }
      if (res.valid && res.guestName) {
        playQuietPress()
        startAudio()
        setGuestName(res.guestName)
        setStage('welcome')
      } else {
        setGateError(
          'Link thiệp mời này chưa khớp với danh sách khách mời — bạn kiểm tra lại đúng link mời riêng của mình rồi dán lại nhé.',
        )
        triggerShake()
      }
    } finally {
      setIsCheckingCode(false)
    }
  }

  const handleStartFromWelcome = () => {
    playQuietPress()
    if (!isPlaying) startAudio()
    setStage('choose')
  }

  const handleToggleFlower = (flowerId: string) => {
    playQuietPress()
    setSelectedIds((prev) => {
      if (prev.includes(flowerId)) {
        return prev.filter((id) => id !== flowerId)
      }
      if (prev.length >= REQUIRED_FLOWER_COUNT) {
        return prev
      }
      return [...prev, flowerId]
    })
  }

  const handleBuildBouquet = () => {
    if (selectedIds.length !== REQUIRED_FLOWER_COUNT) return
    playQuietPress()
    setBouquetSeed((s) => s + 1)
    setStage('bouquet')
  }

  const handleOpenLetter = () => {
    if (bloomPhase !== 'idle') return
    playQuietPress()
    bloomTimersRef.current.forEach((id) => window.clearTimeout(id))
    bloomTimersRef.current = []

    setBloomPhase('blooming')

    const swapTimer = window.setTimeout(() => {
      setStage('letter')
      setBloomPhase('parting')
    }, 1180)

    const finishTimer = window.setTimeout(() => {
      setBloomPhase('idle')
      bloomTimersRef.current = []
    }, 2280)

    bloomTimersRef.current = [swapTimer, finishTimer]
  }

  const handleDownloadKeepsake = async () => {
    if (isExporting || selectedFlowers.length === 0) return
    setIsExporting(true)
    setExportSuccess(false)
    try {
      await exportThankYouKeepsakePng({
        guestName: guestName || config.defaultGuestName,
        graduateName: config.graduateName,
        heading: config.thankYouHeading,
        message: resolvedMessage,
        signOff: config.thankYouSignOff,
        dateDots: config.dateDots,
        selectedFlowers,
      })
      setExportSuccess(true)
      window.setTimeout(() => setExportSuccess(false), 3200)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="min-h-[100dvh] w-full bg-stage sm:py-6">
      <div className="artboard-shadow relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[#FAF8F4] text-ink sm:min-h-[844px] sm:rounded-[14px]">
        {/* Subtle Top-Right Audio Toggle */}
        <button
          type="button"
          onClick={() => {
            playQuietPress()
            toggleAudio()
          }}
          aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          className="absolute top-4 right-4 z-40 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-canvas/85 text-ink/80 shadow-sm backdrop-blur-md transition-colors hover:bg-canvas hover:text-ink"
        >
          {isPlaying ? (
            <Volume2 className="h-4 w-4 text-champagne" strokeWidth={1.7} />
          ) : (
            <VolumeX className="h-4 w-4 text-muted" strokeWidth={1.7} />
          )}
        </button>

        <AnimatePresence mode="wait">
          {/* ============================================================= */}
          {/* STAGE 0: INVITE-LINK UNLOCK GATE OVER SUNLIT WATERCOLOR MEADOW */}
          {/* ============================================================= */}
          {stage === 'gate' && (
            <motion.section
              key="stage-gate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.55, ease: EASE_SOFT }}
              className="relative flex flex-1 flex-col items-center justify-between overflow-hidden px-6 pt-12 pb-10 text-center"
            >
              {/* Sunlit Watercolor Sky & Meadow Backdrop */}
              <img
                src={THANK_YOU_ASSETS.meadowSky}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-white/15 to-transparent"
              />

              {/* Floating Watercolor Accents */}
              <motion.img
                src={WATERCOLOR_FLOWERS[0].src}
                alt=""
                aria-hidden="true"
                animate={{ y: [0, -7, 0], rotate: [-6, -2, -6] }}
                transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute top-14 -left-5 h-20 w-20 object-contain opacity-90 drop-shadow-sm select-none"
              />
              <motion.img
                src={WATERCOLOR_FLOWERS[1].src}
                alt=""
                aria-hidden="true"
                animate={{ y: [0, 6, 0], rotate: [8, 12, 8] }}
                transition={{ duration: 6.1, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute top-24 -right-4 h-16 w-16 object-contain opacity-90 drop-shadow-sm select-none"
              />

              <div className="relative z-10 mt-2">
                <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-ink/60 uppercase">
                  QUÀ ĐÁP LỄ TỐT NGHIỆP
                </p>
                <p className="mt-1.5 font-script text-[54px] leading-[0.88] text-ink drop-shadow-[0_2px_10px_rgba(255,255,255,0.85)]">
                  Thank you
                </p>
                <p className="mt-1 font-serif text-[14.5px] italic text-ink/75">
                  từ {config.graduateName}
                </p>
              </div>

              {/* Center Invite-Link Unlock Card */}
              {isAutoVerifying ? (
                <div className="relative z-10 my-auto rounded-[20px] border border-white/80 bg-canvas/88 px-6 py-7 shadow-[0_20px_48px_-24px_rgba(30,31,35,0.25)] backdrop-blur-md">
                  <p className="font-serif text-[17px] italic text-ink">
                    Đang chuẩn bị thiệp cảm ơn của bạn...
                  </p>
                </div>
              ) : (
                <motion.form
                  key={shakeKey}
                  onSubmit={handleCodeSubmit}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    x: shakeKey > 0 ? [0, -7, 7, -5, 5, 0] : 0,
                  }}
                  transition={{ duration: 0.45, ease: EASE_SOFT }}
                  className="relative z-10 my-auto w-full rounded-[22px] border border-white/85 bg-canvas/90 px-5 pt-6 pb-5 shadow-[0_24px_54px_-24px_rgba(30,31,35,0.24)] backdrop-blur-md"
                >
                  <img
                    src={THANK_YOU_ASSETS.envelopeSage}
                    alt="Phong bì thư cảm ơn"
                    className="mx-auto -mt-12 h-16 w-auto object-contain drop-shadow-[0_8px_16px_rgba(30,31,35,0.16)]"
                  />

                  <h1 className="mt-2 font-serif text-[22px] leading-snug font-normal text-ink">
                    Mở thiệp cảm ơn của riêng bạn
                  </h1>

                  {!useManualName ? (
                    <>
                      <p className="mx-auto mt-1.5 max-w-[295px] text-[12px] leading-relaxed font-light text-muted">
                        Copy{' '}
                        <strong className="font-medium text-ink">
                          link thiệp mời
                        </strong>{' '}
                        (hoặc cả tin nhắn mời) mình từng gửi bạn rồi dán vào ô
                        bên dưới để mở lá thư riêng nhé.
                      </p>

                      {/* Clean Paste-Link Input with 1-Tap Paste / Clear Action */}
                      <div
                        className={`mt-4 flex items-center gap-2 rounded-[13px] border bg-canvas px-3 py-1.5 transition-colors ${
                          extractedInvite.inviteCode
                            ? 'border-champagne bg-canvas shadow-2xs'
                            : 'border-ink/18 focus-within:border-ink'
                        }`}
                      >
                        <Link2
                          className={`h-4 w-4 shrink-0 ${
                            extractedInvite.inviteCode
                              ? 'text-champagne'
                              : 'text-muted/70'
                          }`}
                          strokeWidth={1.7}
                        />
                        <input
                          ref={codeInputRef}
                          type="text"
                          inputMode="url"
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={1500}
                          aria-label="Dán link thiệp mời của bạn để mở khóa"
                          placeholder="Dán link thiệp mời vào đây..."
                          value={codeInput}
                          onChange={(e) => {
                            setCodeInput(e.target.value)
                            if (gateError) setGateError('')
                            if (pasteHint) setPasteHint('')
                          }}
                          className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-ink placeholder:text-muted/55 focus:outline-none"
                        />
                        {codeInput ? (
                          <button
                            type="button"
                            onClick={() => {
                              playQuietPress()
                              setCodeInput('')
                              setGateError('')
                              setPasteHint('')
                              codeInputRef.current?.focus()
                            }}
                            aria-label="Xóa nội dung vừa dán"
                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-alabaster text-muted transition-colors hover:text-ink"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handlePasteLinkFromClipboard()}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-alabaster px-2.5 py-1.5 text-[11px] font-medium text-ink transition-colors hover:border-champagne hover:bg-champagne-soft/30"
                          >
                            <ClipboardPaste
                              className="h-3.5 w-3.5 text-champagne"
                              strokeWidth={1.8}
                            />
                            <span>Dán</span>
                          </button>
                        )}
                      </div>

                      {extractedInvite.inviteCode ? (
                        <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-alabaster/90 px-3 py-1 text-[11px] font-medium text-ink">
                          <Check
                            className="h-3 w-3 text-champagne"
                            strokeWidth={2.4}
                          />
                          <span>Đã nhận diện link thiệp mời của bạn</span>
                        </p>
                      ) : pasteHint ? (
                        <p className="mt-2 text-[11px] font-light text-muted">
                          {pasteHint}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <p className="mx-auto mt-1.5 max-w-[280px] text-[12px] leading-relaxed font-light text-muted">
                        Nhập tên của bạn để mình chuẩn bị bình hoa và lá thư cảm ơn thật chỉn chu nhé.
                      </p>
                      <input
                        type="text"
                        autoFocus
                        maxLength={60}
                        value={manualNameInput}
                        onChange={(e) => {
                          setManualNameInput(e.target.value)
                          if (gateError) setGateError('')
                        }}
                        placeholder="Nhập tên của bạn..."
                        className="mt-4 w-full rounded-[11px] border border-ink/18 bg-canvas px-4 py-3 text-center text-[14px] text-ink placeholder:text-muted/55 focus:border-ink focus:outline-none"
                      />
                    </>
                  )}

                  {gateError && (
                    <p
                      role="alert"
                      className="mt-3 text-[11.5px] leading-relaxed text-accent-wine"
                    >
                      {gateError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={
                      isCheckingCode ||
                      (!useManualName && !codeInput.trim())
                    }
                    className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian py-3 font-geo text-[11.5px] font-medium tracking-[0.16em] text-white uppercase shadow-[0_14px_28px_-14px_rgba(26,27,30,0.65)] transition-all hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <LockOpen className="h-3.5 w-3.5 text-champagne-soft" />
                    <span>
                      {isCheckingCode ? 'Đang mở thư...' : 'Mở thư cảm ơn'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playQuietPress()
                      setGateError('')
                      setPasteHint('')
                      setUseManualName((prev) => !prev)
                    }}
                    className="mt-3 cursor-pointer text-[11.5px] font-light text-muted underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    {useManualName
                      ? 'Quay lại dán link thiệp mời'
                      : 'Không tìm thấy link cũ? Mở bằng tên của bạn'}
                  </button>
                </motion.form>
              )}

              <p className="relative z-10 text-[11px] font-light text-ink/70 drop-shadow-[0_1px_6px_rgba(255,255,255,0.9)]">
                {config.university} · {config.dateDots}
              </p>
            </motion.section>
          )}

          {/* ============================================================= */}
          {/* STAGE 1A: PERSONALIZED SUNNY WATERCOLOR MEADOW WELCOME        */}
          {/* ============================================================= */}
          {stage === 'welcome' && (
            <motion.section
              key="stage-welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.65, ease: EASE_SOFT }}
              className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-7 py-14 text-center"
            >
              <motion.img
                src={THANK_YOU_ASSETS.meadowSky}
                alt=""
                aria-hidden="true"
                initial={{ scale: 1.06 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.6, ease: EASE_SOFT }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent"
              />

              {/* Playful Drifting Watercolor Daisies on Edges */}
              <motion.img
                src={WATERCOLOR_FLOWERS[1].src}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, x: 24, rotate: 20 }}
                animate={{
                  opacity: 0.95,
                  x: 0,
                  y: [0, -8, 0],
                  rotate: [10, 16, 10],
                }}
                transition={{
                  opacity: { duration: 0.9 },
                  y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="pointer-events-none absolute top-[44%] -right-6 h-20 w-20 object-contain drop-shadow-sm select-none"
              />
              <motion.img
                src={WATERCOLOR_FLOWERS[0].src}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, x: -24, rotate: -18 }}
                animate={{
                  opacity: 0.92,
                  x: 0,
                  y: [0, 7, 0],
                  rotate: [-8, -2, -8],
                }}
                transition={{
                  opacity: { duration: 0.9, delay: 0.12 },
                  y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 5.8, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="pointer-events-none absolute top-[22%] -left-6 h-20 w-20 object-contain drop-shadow-sm select-none"
              />

              <div className="relative z-10 -mt-14 max-w-[330px]">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE_SOFT }}
                  className="font-serif text-[20px] italic text-ink/85 drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
                >
                  gửi {guestName || config.defaultGuestName},
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.14, ease: EASE_SOFT }}
                  className="mt-3 font-script text-[62px] leading-[0.88] text-ink drop-shadow-[0_3px_14px_rgba(255,255,255,0.95)]"
                >
                  Thank you
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.26, ease: EASE_SOFT }}
                  className="mt-2 font-serif text-[26px] leading-snug font-light text-ink drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)]"
                >
                  {config.thankYouHeading}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.38, ease: EASE_SOFT }}
                  className="mt-3 font-serif text-[15.5px] italic text-ink/80 drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
                >
                  từ {config.graduateName}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.52, ease: EASE_SOFT }}
                  className="mt-8"
                >
                  <motion.button
                    type="button"
                    onClick={handleStartFromWelcome}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="cursor-pointer rounded-full border border-ink/25 bg-canvas/90 px-7 py-3 font-geo text-[11.5px] font-medium tracking-[0.16em] text-ink uppercase shadow-[0_14px_30px_-14px_rgba(30,31,35,0.35)] backdrop-blur-md transition-colors hover:bg-obsidian hover:text-white"
                  >
                    Chạm để bắt đầu
                  </motion.button>
                </motion.div>
              </div>
            </motion.section>
          )}

          {/* ============================================================= */}
          {/* STAGE 2: CHOOSE YOUR 4 WATERCOLOR FLOWERS (VIDEO 1 MAGIC)     */}
          {/* ============================================================= */}
          {stage === 'choose' && (
            <motion.section
              key="stage-choose"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.55, ease: EASE_SOFT }}
              className="flex flex-1 flex-col bg-[#FAF8F4] px-5 pt-12 pb-8 text-center"
            >
              <header>
                <p className="font-serif text-[13.5px] italic text-muted">
                  Dành riêng cho {guestName || config.defaultGuestName}
                </p>
                <p className="mt-1 font-script text-[42px] leading-[0.9] text-ink">
                  Choose your flowers
                </p>
                <h2 className="mt-1.5 font-serif text-[20px] font-light text-ink/90">
                  Chọn {REQUIRED_FLOWER_COUNT} loài hoa cho bình hoa của bạn
                </h2>
              </header>

              {/* 2x4 Watercolor Flower Selection Grid */}
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
                {WATERCOLOR_FLOWERS.map((flower, idx) => {
                  const orderIndex = selectedIds.indexOf(flower.id)
                  const isSelected = orderIndex !== -1
                  const isDimmed =
                    !isSelected && selectedIds.length >= REQUIRED_FLOWER_COUNT

                  return (
                    <motion.button
                      key={flower.id}
                      type="button"
                      onClick={() => handleToggleFlower(flower.id)}
                      initial={{ opacity: 0, y: 14, scale: 0.94 }}
                      animate={{
                        opacity: isDimmed ? 0.42 : 1,
                        y: 0,
                        scale: 1,
                      }}
                      transition={{
                        opacity: { duration: 0.28 },
                        y: { duration: 0.5, delay: idx * 0.04, ease: EASE_SOFT },
                        scale: { duration: 0.5, delay: idx * 0.04, ease: EASE_SOFT },
                      }}
                      whileHover={{ scale: isDimmed ? 1 : 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-pressed={isSelected}
                      className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                    >
                      <div className="relative flex h-[112px] w-[112px] items-center justify-center">
                        {/* Delicate Hand-Drawn Selection Circle Ring (Video 1 Signature) */}
                        <motion.span
                          aria-hidden="true"
                          initial={false}
                          animate={{
                            scale: isSelected ? 1 : 0.86,
                            opacity: isSelected ? 1 : 0,
                          }}
                          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                          className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-ink/75 bg-canvas/70 shadow-[0_10px_24px_-16px_rgba(30,31,35,0.28)]"
                        />

                        {/* Numbered Selection Badge (1..4) */}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.span
                              initial={{ scale: 0, rotate: -18 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0 }}
                              transition={{
                                type: 'spring',
                                stiffness: 460,
                                damping: 22,
                              }}
                              className="absolute top-0.5 right-0.5 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-obsidian font-geo text-[11px] font-semibold text-white shadow-sm tabular-nums"
                            >
                              {orderIndex + 1}
                            </motion.span>
                          )}
                        </AnimatePresence>

                        <img
                          src={flower.src}
                          alt={flower.name}
                          draggable={false}
                          className="relative z-10 h-[92px] w-[92px] object-contain drop-shadow-[0_6px_12px_rgba(30,31,35,0.08)] transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>

                      <span className="mt-1.5 font-serif text-[14.5px] font-normal text-ink">
                        {flower.name}
                      </span>
                      <span className="text-[10.5px] font-light text-muted">
                        {flower.meaning}
                      </span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Sticky Bottom Counter + Build Bouquet CTA */}
              <div className="mt-auto pt-7">
                <p className="font-geo text-[11px] font-medium tracking-[0.14em] text-muted uppercase tabular-nums">
                  Đã chọn {selectedIds.length} / {REQUIRED_FLOWER_COUNT} loài hoa
                </p>

                <motion.button
                  type="button"
                  onClick={handleBuildBouquet}
                  disabled={selectedIds.length !== REQUIRED_FLOWER_COUNT}
                  whileHover={
                    selectedIds.length === REQUIRED_FLOWER_COUNT
                      ? { y: -1.5, scale: 1.02 }
                      : undefined
                  }
                  whileTap={
                    selectedIds.length === REQUIRED_FLOWER_COUNT
                      ? { scale: 0.97 }
                      : undefined
                  }
                  className="mt-3 w-full cursor-pointer rounded-full bg-obsidian py-3.5 font-geo text-[11.5px] font-medium tracking-[0.16em] text-white uppercase shadow-[0_16px_32px_-14px_rgba(26,27,30,0.55)] transition-all hover:opacity-92 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none"
                >
                  Cắm bình hoa của mình
                </motion.button>
              </div>
            </motion.section>
          )}

          {/* ============================================================= */}
          {/* STAGE 3: ANIMATED VASE ARRANGEMENT + SLIDING SAGE ENVELOPE    */}
          {/* ============================================================= */}
          {stage === 'bouquet' && (
            <motion.section
              key={`stage-bouquet-${bouquetSeed}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.5, ease: EASE_SOFT }}
              className="flex flex-1 flex-col items-center justify-between bg-[#FAF8F4] px-6 pt-14 pb-9 text-center"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.9, ease: EASE_SOFT }}
              >
                <p className="font-serif text-[14px] italic text-muted">
                  bình hoa nhỏ gửi riêng {guestName || config.defaultGuestName}
                </p>
                <p className="mt-1 font-script text-[40px] leading-[0.9] text-ink">
                  flowers for you!
                </p>
              </motion.div>

              {/* 320x380 Animated Watercolor Bouquet Stage */}
              <div className="relative my-2 h-[380px] w-[320px] shrink-0">
                {/* Soft Shadow Below Vase */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleX: 0.4 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="pointer-events-none absolute bottom-[26px] left-1/2 h-[22px] w-[144px] -translate-x-1/2 rounded-full bg-ink/10 blur-[6px]"
                />

                {/* Left Eucalyptus Greenery Sprouting from Vase */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.18, rotate: -4 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: [-18, -14.5, -18],
                  }}
                  transition={{
                    opacity: { duration: 0.45, delay: 0.34 },
                    scale: {
                      type: 'spring',
                      stiffness: 180,
                      damping: 18,
                      delay: 0.34,
                    },
                    rotate: {
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: 0.9,
                    },
                  }}
                  style={{
                    left: 62,
                    top: 52,
                    transformOrigin: '66% 92%',
                  }}
                  className="pointer-events-none absolute z-[4] w-[108px]"
                >
                  <img
                    src={THANK_YOU_ASSETS.leafEucalyptus}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-auto w-full object-contain"
                  />
                </motion.div>

                {/* Right Olive Leaf Stem Sprouting from Vase */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.18, rotate: 4 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: [18, 14, 18],
                  }}
                  transition={{
                    opacity: { duration: 0.45, delay: 0.48 },
                    scale: {
                      type: 'spring',
                      stiffness: 180,
                      damping: 18,
                      delay: 0.48,
                    },
                    rotate: {
                      duration: 6.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                  }}
                  style={{
                    left: 158,
                    top: 56,
                    transformOrigin: '34% 92%',
                  }}
                  className="pointer-events-none absolute z-[5] w-[102px]"
                >
                  <img
                    src={THANK_YOU_ASSETS.leafOlive}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-auto w-full object-contain"
                  />
                </motion.div>

                {/* Organic Curving Sage Stems Growing Upward Into Each Flower */}
                <svg
                  viewBox="0 0 320 380"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[7] h-full w-full"
                >
                  {selectedFlowers.map((flower, idx) => {
                    const slot = BOUQUET_SLOTS[idx]
                    if (!slot) return null
                    const d = `M 160 246 Q ${slot.stemControlX} ${slot.stemControlY} ${slot.x} ${slot.y}`
                    return (
                      <motion.path
                        key={`stem-${flower.id}`}
                        d={d}
                        stroke="#6D856B"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.92 }}
                        transition={{
                          pathLength: {
                            duration: 0.48,
                            delay: 0.62 + idx * 0.28,
                            ease: EASE_SOFT,
                          },
                          opacity: {
                            duration: 0.18,
                            delay: 0.62 + idx * 0.28,
                          },
                        }}
                      />
                    )
                  })}
                </svg>

                {/* Hand-Painted Cobalt Ceramic Bud Vase */}
                <motion.img
                  src={THANK_YOU_ASSETS.vaseCobalt}
                  alt="Bình hoa gốm xanh màu nước"
                  draggable={false}
                  initial={{ opacity: 0, y: 28, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 240,
                    damping: 20,
                    delay: 0.08,
                  }}
                  style={{ left: 96, top: 210, width: 128 }}
                  className="pointer-events-none absolute z-[10] h-auto object-contain drop-shadow-[0_12px_20px_rgba(30,31,35,0.12)] select-none"
                />

                {/* 4 Chosen Watercolor Flowers Blooming One By One */}
                {selectedFlowers.map((flower, idx) => {
                  const slot = BOUQUET_SLOTS[idx]
                  if (!slot) return null
                  const delay = 0.84 + idx * 0.28
                  return (
                    <motion.div
                      key={`bloom-${flower.id}`}
                      initial={{ opacity: 0, scale: 0, y: 18 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: [0, idx % 2 === 0 ? -3 : 3, 0],
                        rotate: [
                          slot.rotate,
                          slot.rotate + (idx % 2 === 0 ? 2.5 : -2.5),
                          slot.rotate,
                        ],
                      }}
                      transition={{
                        opacity: { duration: 0.25, delay },
                        scale: {
                          type: 'spring',
                          stiffness: 280,
                          damping: 16,
                          delay,
                        },
                        y: {
                          duration: 4.5 + idx * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: delay + 0.5,
                        },
                        rotate: {
                          duration: 4.8 + idx * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: delay + 0.5,
                        },
                      }}
                      style={{
                        left: slot.x - slot.size / 2,
                        top: slot.y - slot.size / 2,
                        width: slot.size,
                        height: slot.size,
                        zIndex: slot.zIndex,
                      }}
                      className="pointer-events-none absolute flex items-center justify-center select-none"
                    >
                      <img
                        src={flower.src}
                        alt={flower.name}
                        draggable={false}
                        className="h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(30,31,35,0.12)]"
                      />
                    </motion.div>
                  )
                })}

                {/* Cute Sage Watercolor Envelope Sliding In Beside Vase ("Mở thư nhé") */}
                <motion.button
                  type="button"
                  onClick={handleOpenLetter}
                  initial={{ opacity: 0, x: 42, y: 18, rotate: 12, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    rotate: [4, -2, 4],
                    scale: 1,
                  }}
                  transition={{
                    opacity: { duration: 0.5, delay: 2.05 },
                    x: { type: 'spring', stiffness: 200, damping: 18, delay: 2.05 },
                    y: { type: 'spring', stiffness: 200, damping: 18, delay: 2.05 },
                    scale: { type: 'spring', stiffness: 200, damping: 18, delay: 2.05 },
                    rotate: {
                      duration: 3.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: 2.5,
                    },
                  }}
                  whileHover={{ scale: 1.08, rotate: 0 }}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Chạm mở lá thư cảm ơn"
                  style={{ right: 6, bottom: 20 }}
                  className="group absolute z-[24] flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  <span className="mb-1 rounded-full border border-ink/12 bg-canvas/95 px-2.5 py-0.5 font-serif text-[11px] italic text-ink shadow-xs transition-colors group-hover:bg-obsidian group-hover:text-white">
                    Chạm mở thư
                  </span>
                  <img
                    src={THANK_YOU_ASSETS.envelopeSage}
                    alt="Phong bì thư cảm ơn"
                    draggable={false}
                    className="h-[66px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(30,31,35,0.2)]"
                  />
                </motion.button>
              </div>

              {/* Flower Names & Actions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 2.1, ease: EASE_SOFT }}
                className="w-full space-y-3"
              >
                <p className="text-[11.5px] font-light text-muted">
                  {selectedFlowers.map((f) => f.name).join(' · ')}
                </p>

                <button
                  type="button"
                  onClick={handleOpenLetter}
                  className="w-full cursor-pointer rounded-full bg-obsidian py-3.5 font-geo text-[11.5px] font-medium tracking-[0.16em] text-white uppercase shadow-[0_16px_32px_-14px_rgba(26,27,30,0.55)] transition-opacity hover:opacity-92"
                >
                  Mở lá thư cảm ơn
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playQuietPress()
                    setStage('choose')
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-light text-muted transition-colors hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Chọn lại loài hoa khác</span>
                </button>
              </motion.div>
            </motion.section>
          )}

          {/* ============================================================= */}
          {/* STAGE 4: OPENED SAGE ENVELOPE + LETTER + 4 SWAYING POLAROIDS  */}
          {/* ============================================================= */}
          {stage === 'letter' && (
            <motion.section
              key="stage-letter"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: EASE_SOFT }}
              className="relative flex flex-1 flex-col items-center justify-between overflow-hidden bg-[#FAF8F4] px-5 pt-12 pb-8 text-center"
            >
              {/* Soft Ambient Watercolor Blossoms from Guest's 4 Chosen Flowers */}
              {selectedFlowers[0] && (
                <motion.img
                  src={selectedFlowers[0].src}
                  alt=""
                  aria-hidden="true"
                  animate={{ y: [0, -5, 0], rotate: [-10, -5, -10] }}
                  transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -top-4 -left-7 h-24 w-24 object-contain opacity-38 select-none"
                />
              )}
              {selectedFlowers[1] && (
                <motion.img
                  src={selectedFlowers[1].src}
                  alt=""
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0], rotate: [10, 15, 10] }}
                  transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute top-28 -right-8 h-24 w-24 object-contain opacity-34 select-none"
                />
              )}
              {selectedFlowers[2] && (
                <motion.img
                  src={selectedFlowers[2].src}
                  alt=""
                  aria-hidden="true"
                  animate={{ y: [0, -4, 0], rotate: [8, 3, 8] }}
                  transition={{ duration: 6.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute bottom-32 -left-8 h-24 w-24 object-contain opacity-34 select-none"
                />
              )}
              {selectedFlowers[3] && (
                <motion.img
                  src={selectedFlowers[3].src}
                  alt=""
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0], rotate: [-12, -7, -12] }}
                  transition={{ duration: 6.0, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -right-6 bottom-24 h-22 w-22 object-contain opacity-36 select-none"
                />
              )}

              {/* Top 2 Gently Swaying Polaroids Framing the Opened Letter */}
              <div className="relative z-20 flex w-full items-center justify-between px-1">
                {polaroids.slice(0, 2).map((photoSrc, idx) => (
                  <motion.button
                    key={`pol-top-${idx}`}
                    type="button"
                    onClick={() => {
                      playQuietPress()
                      setLightboxPhoto(photoSrc)
                    }}
                    initial={{ opacity: 0, y: 22, rotate: idx === 0 ? -12 : 12 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotate: idx === 0 ? [-6, -3.5, -6] : [6, 3.5, 6],
                    }}
                    transition={{
                      opacity: { duration: 0.55, delay: 0.25 + idx * 0.1 },
                      y: { duration: 0.65, delay: 0.25 + idx * 0.1, ease: EASE_SOFT },
                      rotate: {
                        duration: 5.2 + idx * 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 0.9,
                      },
                    }}
                    whileHover={{ scale: 1.07, zIndex: 30 }}
                    whileTap={{ scale: 0.97 }}
                    aria-label={`Phóng to ảnh kỷ niệm ${idx + 1}`}
                    className="w-[104px] cursor-pointer rounded-[4px] border border-ink/8 bg-white p-1.5 pb-4 shadow-[0_14px_26px_-14px_rgba(26,27,30,0.32)] focus:outline-none"
                  >
                    <div className="aspect-square w-full overflow-hidden bg-alabaster">
                      <img
                        src={getDisplayImageSrc(photoSrc)}
                        alt={`Khoảnh khắc kỷ niệm ${idx + 1}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Opened Matte Sage Envelope + Sliding Cream Letter Stationery */}
              <div className="relative z-10 -mt-5 w-full pt-8">
                {/* Envelope Opened Back Flap */}
                <div
                  aria-hidden="true"
                  className="mx-auto h-16 w-[92%] rounded-t-[10px] bg-[#4D6354] shadow-inner"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
                  }}
                />

                {/* Envelope Pocket Base */}
                <div className="relative mx-auto -mt-1 rounded-b-[14px] bg-[#3E5245] px-3 pt-0 pb-4 shadow-[0_24px_48px_-22px_rgba(26,27,30,0.42)]">
                  {/* Cream Letter Card Sliding Smoothly Out of Envelope */}
                  <motion.article
                    initial={{ y: 42, opacity: 0 }}
                    animate={{ y: -26, opacity: 1 }}
                    transition={{ duration: 0.72, delay: 0.12, ease: EASE_SOFT }}
                    className="relative z-10 rounded-[12px] border border-champagne/30 bg-[#FFFDF8] px-5 pt-6 pb-5 text-center shadow-[0_16px_34px_-16px_rgba(26,27,30,0.28)]"
                  >
                    <p className="font-serif text-[19px] italic text-ink">
                      Gửi {guestName || config.defaultGuestName},
                    </p>

                    <p className="mt-3 text-[13.5px] leading-[1.82] font-light whitespace-pre-line text-ink/85">
                      {resolvedMessage}
                    </p>

                    <div className="mt-5 border-t border-ink/8 pt-3.5">
                      <p className="font-serif text-[13.5px] italic text-muted">
                        {config.thankYouSignOff}
                      </p>
                      <p className="mt-0.5 font-script text-[34px] leading-none text-ink">
                        {config.graduateName}
                      </p>
                    </div>

                    {/* Mini Row of the 4 Watercolor Flowers Guest Picked */}
                    {selectedFlowers.length > 0 && (
                      <div className="mt-3 flex items-center justify-center gap-1.5">
                        {selectedFlowers.map((flower) => (
                          <img
                            key={`mini-${flower.id}`}
                            src={flower.src}
                            alt={flower.name}
                            title={flower.name}
                            className="h-7 w-7 object-contain"
                          />
                        ))}
                      </div>
                    )}
                  </motion.article>

                  {/* Subtle Bottom Pocket Fold Line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-8 rounded-b-[14px] bg-gradient-to-t from-black/18 to-transparent"
                  />
                </div>
              </div>

              {/* Bottom 2 Gently Swaying Polaroids */}
              {polaroids.length > 2 && (
                <div className="relative z-20 -mt-3 flex w-full items-center justify-between px-1">
                  {polaroids.slice(2, 4).map((photoSrc, idx) => (
                    <motion.button
                      key={`pol-bot-${idx}`}
                      type="button"
                      onClick={() => {
                        playQuietPress()
                        setLightboxPhoto(photoSrc)
                      }}
                      initial={{ opacity: 0, y: 18, rotate: idx === 0 ? 10 : -10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        rotate: idx === 0 ? [5, 2.5, 5] : [-5, -2.5, -5],
                      }}
                      transition={{
                        opacity: { duration: 0.55, delay: 0.4 + idx * 0.1 },
                        y: {
                          duration: 0.65,
                          delay: 0.4 + idx * 0.1,
                          ease: EASE_SOFT,
                        },
                        rotate: {
                          duration: 5.8 + idx * 0.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 1.1,
                        },
                      }}
                      whileHover={{ scale: 1.07, zIndex: 30 }}
                      whileTap={{ scale: 0.97 }}
                      aria-label={`Phóng to ảnh kỷ niệm ${idx + 3}`}
                      className="w-[104px] cursor-pointer rounded-[4px] border border-ink/8 bg-white p-1.5 pb-4 shadow-[0_14px_26px_-14px_rgba(26,27,30,0.32)] focus:outline-none"
                    >
                      <div className="aspect-square w-full overflow-hidden bg-alabaster">
                        <img
                          src={getDisplayImageSrc(photoSrc)}
                          alt={`Khoảnh khắc kỷ niệm ${idx + 3}`}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Actions: Save Keepsake PNG + Re-arrange Bouquet + Link to Invitation */}
              <div className="relative z-20 mt-6 w-full space-y-2.5">
                <button
                  type="button"
                  onClick={() => void handleDownloadKeepsake()}
                  disabled={isExporting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian py-3.5 font-geo text-[11.5px] font-medium tracking-[0.15em] text-white uppercase shadow-[0_16px_32px_-14px_rgba(26,27,30,0.55)] transition-opacity hover:opacity-92 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5 text-champagne-soft" />
                  <span>
                    {isExporting
                      ? 'Đang lưu ảnh kỷ niệm...'
                      : exportSuccess
                        ? 'Đã lưu ảnh vào máy!'
                        : 'Lưu bình hoa & lời cảm ơn'}
                  </span>
                </button>

                <div className="flex items-center justify-center gap-5 pt-1 text-[11.5px] font-light text-muted">
                  <button
                    type="button"
                    onClick={() => {
                      playQuietPress()
                      setSelectedIds([])
                      setStage('choose')
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-ink"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Cắm bình hoa mới</span>
                  </button>
                  <span aria-hidden="true" className="text-ink/20">
                    ·
                  </span>
                  <a
                    href="/"
                    className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink"
                  >
                    Xem lại thiệp mời
                  </a>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Full-Screen Watercolor Flower-Bloom Transition Built from Guest's Chosen Flowers */}
        {bloomPhase !== 'idle' && (
          <FlowerBloomCurtain
            flowers={selectedFlowers}
            phase={bloomPhase}
          />
        )}

        {/* Full-Resolution Lightbox When Guest Taps Any Swaying Polaroid */}
        <AnimatePresence>
          {lightboxPhoto && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Xem ảnh kỷ niệm phóng to"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-5 backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Đóng ảnh"
                className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[82dvh] w-full max-w-[380px] rounded-[6px] bg-white p-3 pb-8 shadow-2xl"
              >
                <img
                  src={lightboxPhoto}
                  alt="Ảnh kỷ niệm lễ tốt nghiệp"
                  className="max-h-[70dvh] w-full object-contain"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
