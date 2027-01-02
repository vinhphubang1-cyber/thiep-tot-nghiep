import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AchievementsSpread } from './components/AchievementsSpread'
import { AmbientBokeh } from './components/AmbientBokeh'
import { ClosingPortrait } from './components/ClosingPortrait'
import { CommunityPhotoboothWall } from './components/CommunityPhotoboothWall'
import { DesktopQrCard } from './components/DesktopQrCard'
import { EditorialHero } from './components/EditorialHero'
import { EditorialIntro } from './components/EditorialIntro'
import { EditorialLookbookGallery } from './components/EditorialLookbookGallery'
import { FloatingActionBar } from './components/FloatingActionBar'
import { GuestbookWall } from './components/GuestbookWall'
import { HostStudioPanel } from './components/HostStudioPanel'
import { InteractiveVipPass } from './components/InteractiveVipPass'
import { IntroCurtain } from './components/IntroCurtain'
import { KodakFilmStrip } from './components/KodakFilmStrip'
import { MusicToggle } from './components/MusicToggle'
import { PhotoboothStudio } from './components/PhotoboothStudio'
import { ReadingProgress } from './components/ReadingProgress'
import { RsvpSection } from './components/RsvpSection'
import { SaveTheDateSection } from './components/SaveTheDateSection'
import { ThankYouExperience } from './components/ThankYouExperience'
import { VinylSoundtrackDrawer } from './components/VinylSoundtrackDrawer'
import { useInvitationConfig } from './context/InvitationConfigContext'
import type { GuestbookWish } from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'
import {
  DEFAULT_GALLERY_SETTINGS,
  fetchGallerySettings,
  fetchVisiblePhotoboothPosts,
  fetchVisibleWishes,
  verifyGuestInvite,
  type PhotoboothGallerySettings,
  type PhotoboothPost,
  type RsvpSubmission,
} from './lib/rsvpApi'
import { fireOpeningCelebration } from './utils/confetti'
import type { GuestInviteSession } from './utils/guestSession'
import {
  getGroupContextFromUrl,
  getInviteContextFromUrl,
  isThankYouRoute,
} from './utils/inviteLink'
import { setFoleyEnabled } from './utils/soundEffects'

function isHostQueryEnabled(): boolean {
  if (typeof window === 'undefined') return false
  const val = new URLSearchParams(window.location.search).get('host')
  return val === '1' || val === 'true'
}

function stripToParamFromUrl(): void {
  if (typeof window === 'undefined') return
  try {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('to')) return
    url.searchParams.delete('to')
    const cleanSearch = url.searchParams.toString()
    const nextUrl = `${url.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${url.hash}`
    window.history.replaceState(null, '', nextUrl)
  } catch {
    // Ignore history API restrictions
  }
}

function App() {
  const [isThankYouPage] = useState<boolean>(() => isThankYouRoute())
  if (isThankYouPage) {
    return <ThankYouExperience />
  }
  return <MainInvitationApp />
}

function MainInvitationApp() {
  const { config, refreshConfig } = useInvitationConfig()
  const inviteContext = useMemo(() => getInviteContextFromUrl(), [])
  const groupContext = useMemo(() => getGroupContextFromUrl(), [])
  const hasCandidateInvite = Boolean(
    inviteContext.guestName && inviteContext.inviteCode,
  )
  const [isHostMode, setIsHostMode] = useState<boolean>(() =>
    isHostQueryEnabled(),
  )
  const [verifiedInvite, setVerifiedInvite] = useState<{
    guestName: string
    inviteCode: string
    inviteSession: GuestInviteSession
  } | null>(null)
  const [isVerifyingInvite, setIsVerifyingInvite] = useState<boolean>(
    () => hasCandidateInvite,
  )
  const [hasEntered, setHasEntered] = useState(false)
  const [isPreparingEnter, setIsPreparingEnter] = useState(false)
  const [isVinylOpen, setIsVinylOpen] = useState(false)
  const [savedRsvp, setSavedRsvp] = useState<RsvpSubmission | null>(null)
  const [wishes, setWishes] = useState<GuestbookWish[]>([])
  const [gallerySettings, setGallerySettings] =
    useState<PhotoboothGallerySettings>(DEFAULT_GALLERY_SETTINGS)
  const [photoboothPosts, setPhotoboothPosts] = useState<PhotoboothPost[]>([])
  const [isRefreshingGallery, setIsRefreshingGallery] = useState(false)
  const {
    isPlaying,
    currentTrack,
    tracks,
    startAudio,
    toggleAudio,
    nextTrack,
    prevTrack,
    selectTrack,
    shuffleTrack,
    seekTo,
    subscribeProgress,
  } = useBackgroundAudio()

  const syncVerifiedInvite = useCallback(async () => {
    if (!inviteContext.rawTo) return

    if (!hasCandidateInvite) {
      stripToParamFromUrl()
      setVerifiedInvite(null)
      setSavedRsvp(null)
      setIsVerifyingInvite(false)
      return
    }

    setIsVerifyingInvite(true)
    try {
      const result = await verifyGuestInvite(
        inviteContext.guestName,
        inviteContext.inviteCode,
      )
      if (result.valid && result.guestName && result.inviteCode) {
        setVerifiedInvite({
          guestName: result.guestName,
          inviteCode: result.inviteCode,
          inviteSession: result.inviteSession ?? 'all',
        })
        setSavedRsvp(result.existingRsvp ?? null)
      } else {
        setVerifiedInvite(null)
        setSavedRsvp(null)
        stripToParamFromUrl()
      }
    } finally {
      setIsVerifyingInvite(false)
    }
  }, [inviteContext, hasCandidateInvite])

  useEffect(() => {
    void syncVerifiedInvite()
  }, [syncVerifiedInvite])

  const isGroupInvite = !hasCandidateInvite && groupContext.groupName.length > 0
  const guestName =
    verifiedInvite?.guestName ||
    (isGroupInvite ? groupContext.groupName : config.defaultGuestName)
  const verifiedInviteCode = verifiedInvite?.inviteCode || ''
  const isLinkedGuest = verifiedInviteCode.length > 0
  const guestSession: GuestInviteSession =
    verifiedInvite?.inviteSession ??
    (isGroupInvite ? groupContext.inviteSession : 'all')

  const refreshPublicWishes = useCallback(async () => {
    const remoteWishes = await fetchVisibleWishes()
    setWishes(remoteWishes)
  }, [])

  const refreshSharedGallery = useCallback(async () => {
    setIsRefreshingGallery(true)
    try {
      const [settings, posts] = await Promise.all([
        fetchGallerySettings(),
        fetchVisiblePhotoboothPosts(),
      ])
      setGallerySettings(settings)
      setPhotoboothPosts(posts)
    } finally {
      setIsRefreshingGallery(false)
    }
  }, [])

  useEffect(() => {
    void refreshPublicWishes()
    void refreshSharedGallery()
  }, [refreshPublicWishes, refreshSharedGallery])

  // Lock page scrolling completely while on the outer invitation cover
  useEffect(() => {
    if (isHostMode || hasEntered || typeof document === 'undefined') return

    const html = document.documentElement
    const body = document.body
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    const prevHtmlOverscroll = html.style.overscrollBehavior
    const prevBodyOverscroll = body.style.overscrollBehavior

    window.scrollTo(0, 0)
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    html.style.overscrollBehavior = 'none'
    body.style.overscrollBehavior = 'none'

    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
      html.style.overscrollBehavior = prevHtmlOverscroll
      body.style.overscrollBehavior = prevBodyOverscroll
    }
  }, [isHostMode, hasEntered])

  const openingBurstTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (openingBurstTimerRef.current !== null) {
        window.clearTimeout(openingBurstTimerRef.current)
      }
    }
  }, [])

  // Sync studio micro-sounds cleanly with the master sound toggle once inside
  useEffect(() => {
    if (hasEntered) {
      setFoleyEnabled(isPlaying)
    }
  }, [hasEntered, isPlaying])

  if (isHostMode) {
    return (
      <HostStudioPanel
        onPublicDataDirty={() => {
          void refreshPublicWishes()
          void refreshSharedGallery()
          void refreshConfig()
          if (isLinkedGuest) {
            void syncVerifiedInvite()
          } else {
            setSavedRsvp(null)
          }
        }}
        onPreviewAsGuest={() => {
          void refreshPublicWishes()
          void refreshSharedGallery()
          void refreshConfig()
          if (isLinkedGuest) {
            void syncVerifiedInvite()
          } else {
            setSavedRsvp(null)
          }
          setIsHostMode(false)
        }}
      />
    )
  }

  const handlePrepareEnter = () => {
    window.scrollTo(0, 0)
    setIsPreparingEnter(true)
    setFoleyEnabled(true)
    startAudio()
    if (openingBurstTimerRef.current !== null) {
      window.clearTimeout(openingBurstTimerRef.current)
    }
    openingBurstTimerRef.current = window.setTimeout(() => {
      openingBurstTimerRef.current = null
      fireOpeningCelebration()
    }, 320)
  }

  const handleEnterComplete = () => {
    setHasEntered(true)
  }

  return (
    <div className="min-h-screen w-full bg-canvas sm:bg-stage sm:py-6">
      {/* Main 430px Pure-White Editorial Magazine Artboard */}
      <main className="artboard-shadow relative mx-auto min-h-[100dvh] w-full max-w-[430px] overflow-x-clip bg-canvas text-ink sm:rounded-[6px]">
        {/* Luminous Opening Screen parting smoothly like a hardcover book (in-flow absolute, never fixed inset-0) */}
        {!hasEntered && (
          <IntroCurtain
            guestName={guestName}
            isVerifying={isVerifyingInvite}
            onPrepareEnter={handlePrepareEnter}
            onEnterComplete={handleEnterComplete}
          />
        )}

        <div
          className={
            !hasEntered && !isPreparingEnter
              ? 'h-[100dvh] overflow-hidden'
              : undefined
          }
        >
          <EditorialHero />
        </div>

        {(isPreparingEnter || hasEntered) && (
          <>
            <EditorialIntro guestName={guestName} />
            <AchievementsSpread />
            <KodakFilmStrip />
            <EditorialLookbookGallery />
            <SaveTheDateSection guestSession={guestSession} />
            <PhotoboothStudio
              guestName={savedRsvp?.guestName || guestName}
              inviteCode={verifiedInviteCode}
              currentTrack={currentTrack}
              allTracks={tracks}
              onSelectTrack={selectTrack}
              gallerySettings={gallerySettings}
              onPostPublished={(post) => {
                setPhotoboothPosts((prev) => [
                  post,
                  ...prev.filter((item) => item.id !== post.id),
                ])
              }}
            />
            <CommunityPhotoboothWall
              posts={photoboothPosts}
              gallerySettings={gallerySettings}
              isRefreshing={isRefreshingGallery}
              onRefresh={() => void refreshSharedGallery()}
              onPostLiked={(postId, nextLikes) => {
                setPhotoboothPosts((prev) =>
                  prev.map((p) =>
                    p.id === postId ? { ...p, likesCount: nextLikes } : p,
                  ),
                )
              }}
              onGoToBooth={() => {
                document
                  .getElementById('photobooth-studio')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            />
            <InteractiveVipPass
              guestName={guestName}
              inviteCode={verifiedInviteCode}
              groupInviteName={isGroupInvite ? groupContext.groupName : ''}
              guestSession={guestSession}
              savedRsvp={savedRsvp}
            />
            <RsvpSection
              lockedGuestName={isLinkedGuest ? guestName : ''}
              inviteCode={verifiedInviteCode}
              guestSession={guestSession}
              existingRsvp={savedRsvp}
              onWishesUpdated={setWishes}
              onSubmissionSaved={(submission) => {
                setSavedRsvp(submission)
              }}
            />
            <GuestbookWall
              wishes={wishes}
              onWriteWish={() => {
                document
                  .getElementById('rsvp-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            />
            <ClosingPortrait />
          </>
        )}

        {/* Atmospheric Bokeh & Tumbling Foils inside <main> (no full-screen fixed overlay) */}
        {hasEntered && <AmbientBokeh />}
      </main>

      {/* Reading Progress, Cinema Controls & Desktop QR */}
      {hasEntered && (
        <>
          <ReadingProgress />
          <MusicToggle
            isPlaying={isPlaying}
            trackTitle={currentTrack.title}
            onToggle={toggleAudio}
            onOpenPlayer={() => setIsVinylOpen(true)}
            pauseAutoScrollExternal={isVinylOpen}
          />
          <FloatingActionBar
            guestName={guestName}
            inviteCode={verifiedInviteCode}
            groupInviteName={isGroupInvite ? groupContext.groupName : ''}
            guestSession={guestSession}
            wishes={wishes}
            onOpenRsvp={() => {
              document
                .getElementById('rsvp-section')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          />
          <DesktopQrCard
            guestName={guestName}
            inviteCode={verifiedInviteCode}
            groupInviteName={isGroupInvite ? groupContext.groupName : ''}
            guestSession={guestSession}
          />
        </>
      )}

      {/* Mini Vinyl Turntable, 7-Track Playlist & Synced Lyrics Drawer */}
      <VinylSoundtrackDrawer
        isOpen={isVinylOpen}
        isPlaying={isPlaying}
        currentTrack={currentTrack}
        tracks={tracks}
        onClose={() => setIsVinylOpen(false)}
        onTogglePlay={toggleAudio}
        onPrevTrack={prevTrack}
        onNextTrack={nextTrack}
        onShuffleTrack={shuffleTrack}
        onSelectTrack={selectTrack}
        onSeekTo={seekTo}
        subscribeProgress={subscribeProgress}
      />
    </div>
  )
}

export default App
