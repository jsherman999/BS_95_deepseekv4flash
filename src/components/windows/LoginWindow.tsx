import { useState, type FormEvent } from 'react'
import { useBluesky } from '../../bluesky/context'
import { IconButterfly } from '../icons'

export function LoginWindow() {
  const { login } = useBluesky()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await login(identifier.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  return (
    <form className="col" onSubmit={onSubmit} style={{ padding: 12, width: 340 }}>
      <div className="row">
        <IconButterfly size={40} />
        <div className="col">
          <b>Connect to Bluesky</b>
          <span className="muted">
            Enter your handle and an App Password. Credentials never leave your
            browser.
          </span>
        </div>
      </div>

      <label>
        Handle
        <input
          className="w95-field"
          style={{ width: '100%', marginTop: 2 }}
          placeholder="you.bsky.social"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          required
        />
      </label>

      <label>
        App Password
        <input
          className="w95-field"
          style={{ width: '100%', marginTop: 2 }}
          type="password"
          placeholder="xxxx-xxxx-xxxx-xxxx"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>

      <div className="muted">
        Create one at{' '}
        <a href="https://bsky.app/settings/app-passwords" target="_blank" rel="noreferrer">
          bsky.app/settings/app-passwords
        </a>{' '}
        (Settings &gt; App Passwords).
      </div>

      {error ? <div className="error-text">{error}</div> : null}

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="muted">
          {busy ? 'Connecting...' : 'Stored only in this browser'}
        </span>
        <button className="w95-btn primary" type="submit" disabled={busy}>
          Connect
        </button>
      </div>
    </form>
  )
}
