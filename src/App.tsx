import { useCallback, useEffect, useMemo, useState } from 'react'
import { AchievementsSpread } from './components/AchievementsSpread'
import { AmbientBokeh } from './components/AmbientBokeh'
import { BeforeAfterSlider } from './components/BeforeAfterSlider'
import { ClosingPortrait } from './components/ClosingPortrait'
import { CommunityPhotoboothWall } from './components/CommunityPhotoboothWall'
import { DesktopQrCard } from './components/DesktopQrCard'
import { EditorialHero } from './components/EditorialHero'
import { EditorialIntro } from './components/EditorialIntro'
import { EditorialLookbookGallery } from './components/EditorialLookbookGallery'
import { FloatingActionBar } from './components/FloatingActionBar'
import { HostStudioPanel } from './components/HostStudioPanel'
import { InteractiveVipPass } from './components/InteractiveVipPass'
import { IntroCurtain } from './components/IntroCurtain'
import { KodakFilmStrip } from './components/KodakFilmStrip'
import { MusicToggle } from './components/MusicToggle'
import { PhotoboothStudio } from './components/PhotoboothStudio'
import { ReadingProgress } from './components/ReadingProgress'
import { RsvpModal } from './components/RsvpModal'
import { SaveTheDateSection } from './components/SaveTheDateSection'
import { ScratchRevealCard } from './components/ScratchRevealCard'
import { useInvitationConfig } from './context/InvitationConfigContext'
import {
  DEFAULT_GUESTBOOK_WISHES,
  type GuestbookWish,
} from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'
import {
  DEFAULT_GALLERY_SETTINGS,
  fetchGallerySettings,
  fetchVisiblePhotoboothPosts,
  fetchVisibleWishes,
  loadMySavedRsvp,
  type PhotoboothGallerySettings,
  type PhotoboothPost,
  type RsvpSubmission,
} from './lib/rsvpApi'
import { getInviteContextFromUrl } from './utils/inviteLink'
import { setFoleyEnabled } from './utils/soundEffects'

function isHostQueryEnabled(): boolean {
  if (typeof window === 'undefined') return false
  const val = new URLSearchParams(window.location.search).get('host')
  return val === '1' || val === 'true'
}

function App() {
  const { config, refreshConfig } = useInvitationConfig()
  const inviteContext = useMemo(() => getInviteContextFromUrl(), [])
  const initialUrlName = inviteContext.guestName
  const initialUrlCode = inviteContext.inviteCode
  const [isHostMode, setIsHostMode] = useState<boolean>(() =>
    isHostQueryEnabled(),
  )
  const [guestName, setGuestName] = useState<string>(
    () => initialUrlName || config.defaultGuestName,
  )
  const [hasEntered, setHasEntered] = useState(false)
  const [isRsvpOpen, setIsRsvpOpen] = useState(false)
  const [savedRsvp, setSavedRsvp] = useState<RsvpSubmission | null>(() =>
    loadMySavedRsvp(),
  )
  const [wishes, setWishes] = useState<GuestbookWish[]>(
    DEFAULT_GUESTBOOK_WISHES,
  )
  const [gallerySettings, setGallerySettings] =
    useState<PhotoboothGallerySettings>(DEFAULT_GALLERY_SETTINGS)
  const [photoboothPosts, setPhotoboothPosts] = useState<PhotoboothPost[]>([])
  const [isRefreshingGallery, setIsRefreshingGallery] = useState(false)
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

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
          setSavedRsvp(loadMySavedRsvp())
        }}
        onPreviewAsGuest={() => {
          void refreshPublicWishes()
          void refreshSharedGallery()
          void refreshConfig()
          setSavedRsvp(loadMySavedRsvp())
          setIsHostMode(false)
        }}
      />
    )
  }

  const handlePrepareEnter = (enteredName: string) => {
    setGuestName(enteredName)
    setFoleyEnabled(true)
    startAudio()
  }

  const handleEnterComplete = () => {
    setHasEntered(true)
  }

  return (
    <div className="min-h-[100dvh] w-full bg-stage sm:py-6">
      {/* Luminous Opening Screen parting smoothly like a hardcover book */}
      {!hasEntered && (
        <IntroCurtain
          initialUrlName={initialUrlName}
          onPrepareEnter={handlePrepareEnter}
          onEnterComplete={handleEnterComplete}
        />
      )}

      {/* Main 430px Pure-White Editorial Magazine Artboard */}
      <main className="artboard-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-canvas text-ink sm:rounded-[6px]">
        <EditorialHero />
        <EditorialIntro guestName={guestName} />
        <AchievementsSpread />
        <ScratchRevealCard guestName={guestName} />
        <KodakFilmStrip />
        <BeforeAfterSlider />
        <EditorialLookbookGallery />
        <SaveTheDateSection />
        <PhotoboothStudio
          guestName={guestName}
          inviteCode={initialUrlCode}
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
          inviteCode={initialUrlCode}
          savedRsvp={
            initialUrlName &&
            savedRsvp &&
            savedRsvp.guestName.trim() !== initialUrlName.trim()
              ? null
              : savedRsvp
          }
          onOpenRsvp={() => setIsRsvpOpen(true)}
        />
        <ClosingPortrait
          wishes={wishes}
          onOpenRsvp={() => setIsRsvpOpen(true)}
        />
      </main>

      {/* Atmospheric Motion, Reading Progress, Cinema Controls & Desktop QR */}
      {hasEntered && (
        <>
          <ReadingProgress />
          <AmbientBokeh />
          <MusicToggle
            isPlaying={isPlaying}
            onToggle={toggleAudio}
            pauseAutoScrollExternal={isRsvpOpen}
          />
          <FloatingActionBar
            guestName={guestName}
            inviteCode={initialUrlCode}
            wishes={wishes}
            onOpenRsvp={() => setIsRsvpOpen(true)}
          />
          <DesktopQrCard guestName={guestName} inviteCode={initialUrlCode} />
        </>
      )}

      {/* Modern Bottom-Sheet RSVP, Role Tag, Photo Attachment & Signature Modal */}
      <RsvpModal
        isOpen={isRsvpOpen}
        initialGuestName={guestName}
        lockedGuestName={initialUrlName}
        onClose={() => setIsRsvpOpen(false)}
        onWishesUpdated={setWishes}
        onSubmissionSaved={(submission) => {
          setSavedRsvp(submission)
          if (!initialUrlName && submission.guestName.trim()) {
            setGuestName(submission.guestName.trim())
          }
        }}
      />
    </div>
  )
}

export default App
