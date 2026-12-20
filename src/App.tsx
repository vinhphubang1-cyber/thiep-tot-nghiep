import { useMemo, useState } from 'react'
import { BellyBandScene } from './components/BellyBandScene'
import { EditorialCover } from './components/EditorialCover'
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
      </main>
    </div>
  )
}

export default App
