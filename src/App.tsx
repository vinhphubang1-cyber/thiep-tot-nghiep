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
  getGuestNameFromUrl,
  getRawGuestNameFromUrl,
  type GuestbookWish,
} from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'
import { loadGuestbookWishes } from './lib/rsvpApi'

function App() {
  const guestName = useMemo(() => getGuestNameFromUrl(), [])
  const rawUrlGuestName = useMemo(() => getRawGuestNameFromUrl(), [])
  const [hasEntered, setHasEntered] = useState(false)
  const [isRsvpOpen, setIsRsvpOpen] = useState(false)
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    loadGuestbookWishes(),
  )
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

  const handleEnter = () => {
    startAudio()
    setHasEntered(true)
  }

  return (
    <div className="min-h-[100dvh] w-full bg-stage sm:py-6">
      {/* Cinematic Full-Bleed Opening Curtain (CineLove Our Love Begins style) */}
      <AnimatePresence>
        {!hasEntered && (
          <IntroCurtain guestName={guestName} onEnter={handleEnter} />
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
        initialGuestName={rawUrlGuestName}
        onClose={() => setIsRsvpOpen(false)}
        onWishesUpdated={setWishes}
      />
    </div>
  )
}

export default App
