import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_INVITATION_CONFIG,
  fetchInvitationConfigFromDb,
  resetInvitationConfigInDb,
  saveInvitationConfigToDb,
  type InvitationConfig,
} from '../lib/invitationConfig'

interface InvitationConfigContextValue {
  config: InvitationConfig
  isConfigLoaded: boolean
  refreshConfig: () => Promise<void>
  saveConfig: (hostToken: string, next: InvitationConfig) => Promise<void>
  resetConfig: (hostToken: string) => Promise<void>
}

const InvitationConfigContext =
  createContext<InvitationConfigContextValue | null>(null)

export function InvitationConfigProvider({
  children,
}: {
  children: ReactNode
}) {
  const [config, setConfig] = useState<InvitationConfig>(
    DEFAULT_INVITATION_CONFIG,
  )
  const [isConfigLoaded, setIsConfigLoaded] = useState(false)

  const refreshConfig = useCallback(async () => {
    const remote = await fetchInvitationConfigFromDb()
    setConfig(remote)
    setIsConfigLoaded(true)
  }, [])

  useEffect(() => {
    void refreshConfig()
  }, [refreshConfig])

  const saveConfig = useCallback(
    async (hostToken: string, next: InvitationConfig) => {
      await saveInvitationConfigToDb(hostToken, next)
      setConfig(next)
    },
    [],
  )

  const resetConfig = useCallback(async (hostToken: string) => {
    await resetInvitationConfigInDb(hostToken)
    setConfig(DEFAULT_INVITATION_CONFIG)
  }, [])

  return (
    <InvitationConfigContext.Provider
      value={{ config, isConfigLoaded, refreshConfig, saveConfig, resetConfig }}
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
