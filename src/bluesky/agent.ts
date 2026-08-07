import { AtpAgent, type AtpSessionData } from '@atproto/api'

export const agent = new AtpAgent({ service: 'https://bsky.social' })

const SESSION_KEY = 'bsky95.session.v1'

export function loadSavedSession(): AtpSessionData | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AtpSessionData
    if (parsed && typeof parsed.did === 'string') return parsed
    return null
  } catch {
    return null
  }
}

export function saveSession(session: AtpSessionData | undefined) {
  try {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // storage may be unavailable; auth just won't persist across reloads
  }
}

export function clearSavedSession() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

export function didToHandle(did: string, fallback: string): string {
  return fallback || did
}
