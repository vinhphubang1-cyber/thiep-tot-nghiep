import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ClosingPortrait } from './components/ClosingPortrait'
import { EditorialHero } from './components/EditorialHero'
import { EditorialIntro } from './components/EditorialIntro'
import { FloatingActionBar } from './components/FloatingActionBar'
import { IntroCurtain } from './components/IntroCurtain'
import { KodakFilmStrip } from './components/KodakFilmStrip'
import { MusicToggle } from './components/MusicToggle'
import { RsvpModal } from './components/RsvpModal'
import { SaveTheDateSection } from './components/SaveTheDateSection'
import {
  getRawGuestNameFromUrl,
  INVITATION_INFO,
  type GuestbookWish,
} from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'
import { loadGuestbookWishes } from './lib/rsvpApi'

function App() {
  const initialUrlName = useMemo(() => getRawGuestNameFromUrl(), [])
  const [guestName, setGuestName] = useState<string>(
    () => initialUrlName || INVITATION_INFO.defaultGuestName,
  )
  const [hasEntered, setHasEntered] = useState(false)
  const [isRsvpOpen, setIsRsvpOpen] = useState(false)
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    loadGuestbookWishes(),
  )
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

  const handleEnter = (enteredName: string) => {
    setGuestName(enteredName)
    startAudio()
    setHasEntered(true)
  }

  return (
    <div className="min-h-[100dvh] w-full bg-stage sm:py-6">
      {/* Bright Luminous Opening Screen with Required Guest Name Personalization */}
      <AnimatePresence>
        {!hasEntered && (
          <IntroCurtain initialUrlName={initialUrlName} onEnter={handleEnter} />
        )}
      </AnimatePresence>

      {/* Main 430px Pure-White Editorial Magazine Artboard */}
      <main className="artboard-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-canvas text-ink sm:rounded-[6px]">
        <EditorialHero />
        <EditorialIntro guestName={guestName} />
        <KodakFilmStrip />
        <SaveTheDateSection />
        <ClosingPortrait
          wishes={wishes}
          onOpenRsvp={() => setIsRsvpOpen(true)}
        />
      </main>

      {/* Signature CineLove Floating Circular Music Button & Glassmorphic Bottom Toolbar */}
      {hasEntered && (
        <>
          <MusicToggle isPlaying={isPlaying} onToggle={toggleAudio} />
          <FloatingActionBar
            wishes={wishes}
            onOpenRsvp={() => setIsRsvpOpen(true)}
          />
        </>
      )}

      {/* Modern Bottom-Sheet RSVP & Personalized Story Pass Modal */}
      <RsvpModal
        isOpen={isRsvpOpen}
        initialGuestName={guestName}
        onClose={() => setIsRsvpOpen(false)}
        onWishesUpdated={setWishes}
      />
    </div>
  )
}

export default App
