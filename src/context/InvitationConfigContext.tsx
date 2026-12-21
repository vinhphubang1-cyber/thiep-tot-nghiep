import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_INVITATION_CONFIG,
  loadInvitationConfig,
  resetInvitationConfig,
  saveInvitationConfig,
  type InvitationConfig,
} from '../lib/invitationConfig'

interface InvitationConfigContextValue {
  config: InvitationConfig
  saveConfig: (next: InvitationConfig) => Promise<{ savedToDisk: boolean }>
  resetConfig: () => Promise<{ savedToDisk: boolean }>
}

const InvitationConfigContext =
  createContext<InvitationConfigContextValue | null>(null)

export function InvitationConfigProvider({
  children,
}: {
  children: ReactNode
}) {
  const [config, setConfig] = useState<InvitationConfig>(() =>
    loadInvitationConfig(),
  )

  const saveConfig = useCallback(async (next: InvitationConfig) => {
    setConfig(next)
    return saveInvitationConfig(next)
  }, [])

  const resetConfig = useCallback(async () => {
    setConfig(DEFAULT_INVITATION_CONFIG)
    return resetInvitationConfig()
  }, [])

  return (
    <InvitationConfigContext.Provider
      value={{ config, saveConfig, resetConfig }}
    >
      {children}
    </InvitationConfigContext.Provider>
  )
}

export function useInvitationConfig(): InvitationConfigContextValue {
  const ctx = useContext(InvitationConfigContext)
  if (!ctx) {
    throw new Error(
      'useInvitationConfig must be used inside InvitationConfigProvider',
    )
  }
  return ctx
}
