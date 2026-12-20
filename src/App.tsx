import { useMemo, useState } from 'react'
import { BellyBandScene } from './components/BellyBandScene'
import { EditorialCover } from './components/EditorialCover'
import { EditorialLedger } from './components/EditorialLedger'
import { EventTicket } from './components/EventTicket'
import { PolaroidDeck } from './components/PolaroidDeck'
import { getGuestNameFromUrl } from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'

function App() {
  const guestName = useMemo(() => getGuestNameFromUrl(), [])
  const [isOpened, setIsOpened] = useState(false)
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()

  return (
    <div className="min-h-[100dvh] w-full bg-desk-linen sm:px-4 sm:py-6">
      <main className="studio-sheet-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-paper-stock text-ink-primary sm:rounded-[3px]">
        {/* Scene 1 rests right beneath the paper belly-band */}
        <div className="relative">
          <EditorialCover
            isRevealed={isOpened}
            isPlaying={isPlaying}
            onToggleAudio={toggleAudio}
          />

          {/* Scene 0: Minimalist cream cover wrapped in Navy paper belly-band + SVG wax seal */}
          {!isOpened && (
            <BellyBandScene
              guestName={guestName}
              onOpenStart={startAudio}
              onOpenComplete={() => setIsOpened(true)}
            />
          )}
        </div>

        {/* Scenes 2, 3 & 4 appear seamlessly beneath Scene 1 once the belly-band is opened */}
        {isOpened && (
          <>
            <EditorialLedger />
            <PolaroidDeck />
            <EventTicket />
          </>
        )}
      </main>
    </div>
  )
}

export default App
