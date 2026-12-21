import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { InvitationConfigProvider } from './context/InvitationConfigContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <InvitationConfigProvider>
      <App />
    </InvitationConfigProvider>
  </StrictMode>,
)
