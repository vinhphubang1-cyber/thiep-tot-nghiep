import { useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { EditorialCover } from './components/EditorialCover'
import { EnvelopeScene } from './components/EnvelopeScene'
import { getGuestNameFromUrl } from './data/invitation'
import { useBackgroundAudio } from './hooks/useBackgroundAudio'

function App() {
  const guestName = useMemo(() => getGuestNameFromUrl(), [])
  const [isOpened, setIsOpened] = useState(false)
  const { isPlaying, startAudio, toggleAudio } = useBackgroundAudio()
  const dossierAnchorRef = useRef<HTMLDivElement | null>(null)

  const handleScrollNext = () => {
    dossierAnchorRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-[100dvh] w-full bg-desk-linen sm:px-4 sm:py-6">
      <main className="editorial-sheet-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-paper-stock text-ink-primary sm:rounded-[3px]">
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <EnvelopeScene
              key="scene-0-envelope"
              guestName={guestName}
              onOpenStart={startAudio}
              onOpenComplete={() => setIsOpened(true)}
            />
          ) : (
            <EditorialCover
              key="scene-1-editorial-cover"
              guestName={guestName}
              isPlaying={isPlaying}
              onToggleAudio={toggleAudio}
              onScrollNext={handleScrollNext}
            />
          )}
        </AnimatePresence>

        {/* Anchor chuẩn bị sẵn cho Cảnh 2 (Nội dung chi tiết hồ sơ tốt nghiệp) */}
        <div ref={dossierAnchorRef} id="ho-so-chi-tiet" className="h-0 w-full" />
      </main>
    </div>
  )
}

export default App
