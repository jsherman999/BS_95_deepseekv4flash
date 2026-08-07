import { useCallback, useEffect, useState } from 'react'
import { BlueskyProvider } from './bluesky/BlueskyProvider'
import { useBluesky } from './bluesky/context'
import { WindowFrame } from './components/Window'
import { DesktopIcon } from './components/DesktopIcon'
import { Taskbar } from './components/Taskbar'
import {
  IconCompose,
  IconTimeline,
  IconFeeds,
  IconProfile,
} from './components/icons'
import { LoginWindow } from './components/windows/LoginWindow'
import { TimelineWindow } from './components/windows/TimelineWindow'
import { ComposerWindow } from './components/windows/ComposerWindow'
import { FeedsWindow } from './components/windows/FeedsWindow'
import { ProfileWindow } from './components/windows/ProfileWindow'

type WindowKind = 'compose' | 'timeline' | 'feeds' | 'profile' | 'about'

interface WinState {
  id: number
  kind: WindowKind
  x: number
  y: number
  w: number
  h: number
  z: number
  minimized: boolean
}

const SIZES: Record<WindowKind, { w: number; h: number }> = {
  compose: { w: 440, h: 340 },
  timeline: { w: 540, h: 470 },
  feeds: { w: 640, h: 470 },
  profile: { w: 500, h: 460 },
  about: { w: 380, h: 320 },
}

const META: Record<WindowKind, { title: string; icon: React.ReactNode }> = {
  compose: { title: 'New Post', icon: <IconCompose size={16} /> },
  timeline: { title: 'Home Timeline', icon: <IconTimeline size={16} /> },
  feeds: { title: 'Custom Feeds', icon: <IconFeeds size={16} /> },
  profile: { title: 'My Profile', icon: <IconProfile size={16} /> },
  about: { title: 'About B-SKY 95', icon: <IconProfile size={16} /> },
}

function Desktop({ onOpen }: { onOpen: (k: WindowKind) => void }) {
  const { status } = useBluesky()
  const enabled = status === 'ready'
  const icons = [
    { kind: 'compose' as const, label: 'New Post', icon: <IconCompose size={36} /> },
    { kind: 'timeline' as const, label: 'Home Timeline', icon: <IconTimeline size={36} /> },
    { kind: 'feeds' as const, label: 'Custom Feeds', icon: <IconFeeds size={36} /> },
    { kind: 'profile' as const, label: 'My Profile', icon: <IconProfile size={36} /> },
  ]
  return (
    <div className="desktop-icons">
      {icons.map((ic) => (
        <DesktopIcon
          key={ic.kind}
          label={ic.label}
          icon={ic.icon}
          disabled={!enabled}
          onOpen={() => onOpen(ic.kind)}
        />
      ))}
      {!enabled ? (
        <div className="muted" style={{ marginTop: 8, maxWidth: 90 }}>
          Connect to Bluesky first (below).
        </div>
      ) : null}
    </div>
  )
}

function AboutWindow() {
  return (
    <div className="col" style={{ padding: 12 }}>
      <div className="row">
        <IconCompose size={40} />
        <b style={{ fontSize: 15 }}>B-SKY 95</b>
      </div>
      <p>
        A Windows 95 style demo client for Bluesky / AT Protocol, built with
        React + Vite and the official <code>@atproto/api</code> SDK.
      </p>
      <p className="muted">
        Privacy: this is a static site on GitHub Pages. Nothing is stored on the
        server. Your handle and App Password only live in your browser
        (localStorage) and can be cleared with Log Out.
      </p>
      <p className="muted">
        Not affiliated with Microsoft or Bluesky. For demo purposes only.
      </p>
    </div>
  )
}

function AppInner() {
  const { status, handle, logout } = useBluesky()
  const [windows, setWindows] = useState<WinState[]>([])
  const [zTop, setZTop] = useState(10)
  const [startOpen, setStartOpen] = useState(false)
  const [nextId, setNextId] = useState(1)

  const focusWindow = useCallback(
    (id: number) => {
      setZTop((z) => z + 1)
      setWindows((ws) =>
        ws.map((w) => (w.id === id ? { ...w, z: zTop + 1, minimized: false } : w)),
      )
    },
    [zTop],
  )

  const open = useCallback(
    (kind: WindowKind) => {
      const existing = windows.find((w) => w.kind === kind)
      if (existing) {
        focusWindow(existing.id)
        return
      }
      const { w, h } = SIZES[kind]
      const offset = windows.length * 24
      const x = Math.max(8, Math.min(80 + offset, window.innerWidth - w - 12))
      const y = Math.max(8, Math.min(60 + offset, window.innerHeight - 30 - h - 12))
      setZTop((z) => z + 1)
      const id = nextId
      setNextId((n) => n + 1)
      setWindows((ws) => [
        ...ws,
        { id, kind, x, y, w, h, z: zTop + 1, minimized: false },
      ])
      setStartOpen(false)
    },
    [windows, nextId, zTop, focusWindow],
  )

  const close = useCallback((id: number) => {
    setWindows((ws) => ws.filter((w) => w.id !== id))
  }, [])

  const minimize = useCallback((id: number) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)))
  }, [])

  const move = useCallback((id: number, x: number, y: number) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w)))
  }, [])

  const onStartItem = useCallback(
    (key: string) => {
      setStartOpen(false)
      if (key === 'logout') {
        void logout()
        setWindows([])
      } else if (key === 'about') {
        open('about')
      } else if (key === 'compose' || key === 'timeline' || key === 'feeds' || key === 'profile') {
        open(key)
      }
    },
    [open, logout],
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setStartOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const booting = status === 'boot'
  const loggedIn = status === 'ready'
  const showLogin = status === 'anon' || status === 'boot'

  const taskButtons = windows
    .filter((w) => w.kind !== 'about')
    .map((w) => {
      const active = !w.minimized && w.z === Math.max(...windows.map((x) => x.z))
      return {
        id: w.id,
        title: META[w.kind].title,
        icon: META[w.kind].icon,
        active,
        onClick: () => (w.minimized ? focusWindow(w.id) : minimize(w.id)),
      }
    })

  const topZ = windows.length ? Math.max(...windows.map((w) => w.z)) : 0

  return (
    <>
      <div className="desktop">
        <Desktop onOpen={open} />
        {windows.map((w) => (
          <WindowFrame
            key={w.id}
            title={META[w.kind].title}
            icon={META[w.kind].icon}
            x={w.x}
            y={w.y}
            w={w.w}
            h={w.h}
            z={w.z}
            active={w.z === topZ}
            onFocus={() => focusWindow(w.id)}
            onClose={() => close(w.id)}
            onMinimize={() => minimize(w.id)}
            onMove={(x, y) => move(w.id, x, y)}
          >
            {w.kind === 'compose' ? (
              <ComposerWindow key={w.id} />
            ) : w.kind === 'timeline' ? (
              <TimelineWindow key={w.id} />
            ) : w.kind === 'feeds' ? (
              <FeedsWindow key={w.id} />
            ) : w.kind === 'profile' ? (
              <ProfileWindow key={w.id} />
            ) : (
              <AboutWindow key={w.id} />
            )}
          </WindowFrame>
        ))}

        {showLogin ? (
          <WindowFrame
            title="Connect to Bluesky"
            icon={<IconCompose size={16} />}
            x={Math.max(8, Math.round((window.innerWidth - 380) / 2))}
            y={Math.max(8, Math.round((window.innerHeight - 30 - 320) / 2))}
            w={380}
            h={320}
            z={zTop}
            active
            onFocus={() => focusWindow(-1)}
            onClose={() => {}}
            onMinimize={() => {}}
            onMove={() => {}}
          >
            {booting ? (
              <div className="col center" style={{ padding: 24 }}>
                <span className="busy">Loading your session...</span>
              </div>
            ) : (
              <LoginWindow key={String(loggedIn)} />
            )}
          </WindowFrame>
        ) : null}
      </div>

      <Taskbar
        startOpen={startOpen}
        onToggleStart={() => setStartOpen((s) => !s)}
        taskButtons={taskButtons}
        onStartItem={onStartItem}
        loggedIn={loggedIn}
      />

      {loggedIn ? (
        <div
          style={{
            position: 'fixed',
            top: 3,
            right: 8,
            zIndex: 9999,
            color: '#333',
            fontSize: 11,
            userSelect: 'none',
          }}
        >
          signed in as <b>{handle}</b>
        </div>
      ) : null}
    </>
  )
}

export default function App() {
  return (
    <BlueskyProvider>
      <AppInner />
    </BlueskyProvider>
  )
}
