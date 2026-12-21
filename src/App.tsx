import { useMemo, useState } from 'react'
import { BellyBandScene } from './components/BellyBandScene'
import { ClosingSection } from './components/ClosingSection'
import { DappledSunlight } from './components/DappledSunlight'
import { EditorialCover } from './components/EditorialCover'
import { EditorialLedger } from './components/EditorialLedger'
import { EventTicket } from './components/EventTicket'
import { GuestbookWall } from './components/GuestbookWall'
import { PolaroidDeck } from './components/PolaroidDeck'
import { RsvpSection } from './components/RsvpSection'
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
  const [isOpened, setIsOpened] = useState(false)
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    loadGuestbookWishes(),
  )
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

  return (
    <div className="min-h-[100dvh] w-full bg-desk-linen sm:px-4 sm:py-6">
      {/* Subtle atmospheric afternoon window leaf shadow across the cotton paper */}
      <DappledSunlight />

      <main className="studio-sheet-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-paper-stock text-ink-primary sm:rounded-[2px]">
        {/* Scene 1 rests right beneath the paper belly-band */}
        <div className="relative">
          <EditorialCover
            isRevealed={isOpened}
            isPlaying={isPlaying}
            onToggleAudio={toggleAudio}
          />

          {/* Scene 0: Quiet luxury cover wrapped in obsidian belly-band + deep burgundy wax seal */}
          {!isOpened && (
            <BellyBandScene
              guestName={guestName}
              onOpenStart={startAudio}
              onOpenComplete={() => setIsOpened(true)}
            />
          )}
        </div>

        {/* Full invitation unfolds calmly beneath Scene 1 once opened */}
        {isOpened && (
          <>
            <EditorialLedger />
            <PolaroidDeck />
            <EventTicket />
            <RsvpSection
              initialGuestName={rawUrlGuestName}
              onWishesUpdated={setWishes}
            />
            <GuestbookWall wishes={wishes} />
            <ClosingSection />
          </>
        )}
      </main>
    </div>
  )
}

export default App
