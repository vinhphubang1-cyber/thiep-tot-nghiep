import { useRef } from 'react'
import { CoverScreen } from './components/CoverScreen'

function App() {
  const nextSectionRef = useRef<HTMLDivElement | null>(null)

  const handleOpenInvitation = () => {
    nextSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-[100dvh] w-full bg-linen-desk sm:px-4 sm:py-6">
      <main className="card-paper-shadow relative mx-auto w-full max-w-[430px] overflow-hidden bg-cream-paper text-espresso sm:rounded-[6px]">
        <CoverScreen onOpenInvitation={handleOpenInvitation} />

        {/* Anchor chuẩn bị sẵn cho Màn 2 (Nội dung chi tiết thiệp) */}
        <div ref={nextSectionRef} id="noi-dung-thiep" className="h-0 w-full" />
      </main>
    </div>
  )
}

export default App
