import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initBotId } from 'botid/client/core'
import './index.css'
import App from './App.tsx'
import { MobileActionOverlay } from './components/MobileActionOverlay.tsx'
import { InvitationConfigProvider } from './context/InvitationConfigContext.tsx'

if (import.meta.env.PROD && typeof window !== 'undefined') {
  try {
    initBotId({
      protect: [
        { path: '/api/rsvp', method: 'POST' },
        { path: '/api/photobooth', method: 'POST' },
      ],
    })
  } catch {
    // Never block app rendering if a browser extension restricts BotID script loading
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <InvitationConfigProvider>
      <App />
      <MobileActionOverlay />
    </InvitationConfigProvider>
  </StrictMode>,
)
