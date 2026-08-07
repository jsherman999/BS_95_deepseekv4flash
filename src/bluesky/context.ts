import { createContext, useContext } from 'react'

export type AuthStatus = 'boot' | 'anon' | 'ready' | 'error'

export interface BlueskyContextValue {
  status: AuthStatus
  error: string | null
  handle: string
  displayName: string
  login: (identifier: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const BlueskyContext = createContext<BlueskyContextValue | null>(null)

export function useBluesky(): BlueskyContextValue {
  const ctx = useContext(BlueskyContext)
  if (!ctx) throw new Error('useBluesky must be used within BlueskyProvider')
  return ctx
}
