import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { agent, clearSavedSession, loadSavedSession, saveSession } from './agent'
import { BlueskyContext, type AuthStatus } from './context'

export function BlueskyProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('boot')
  const [error, setError] = useState<string | null>(null)
  const [handle, setHandle] = useState('')
  const [displayName, setDisplayName] = useState('')

  useEffect(() => {
    let cancelled = false
    const saved = loadSavedSession()
    if (!saved) {
      setStatus('anon')
      return
    }
    agent
      .resumeSession(saved)
      .then(({ data }) => {
        if (cancelled) return
        saveSession(agent.session)
        const sess = data
        setHandle(sess.handle ?? saved.handle ?? '')
        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        clearSavedSession()
        setStatus('anon')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (identifier: string, password: string) => {
    setError(null)
    setStatus('boot')
    try {
      const { data } = await agent.login({ identifier, password })
      saveSession(agent.session)
      setHandle(data.handle)
      setStatus('ready')
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(msg)
      setStatus('anon')
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await agent.logout()
    } catch {
      // ignore logout errors; clear local state regardless
    }
    clearSavedSession()
    setHandle('')
    setDisplayName('')
    setError(null)
    setStatus('anon')
  }, [])

  const value = useMemo(
    () => ({ status, error, handle, displayName, login, logout }),
    [status, error, handle, displayName, login, logout],
  )

  return (
    <BlueskyContext.Provider value={value}>{children}</BlueskyContext.Provider>
  )
}
