import { useEffect, useState } from 'react'

export interface TaskButton {
  id: number
  title: string
  icon: React.ReactNode
  active: boolean
  onClick: () => void
}

interface TaskbarProps {
  startOpen: boolean
  onToggleStart: () => void
  taskButtons: TaskButton[]
  onStartItem: (key: string) => void
  loggedIn: boolean
}

export function Taskbar({ startOpen, onToggleStart, taskButtons, onStartItem, loggedIn }: TaskbarProps) {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const clock = time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  return (
    <div className="taskbar">
      <button
        type="button"
        className={`w95-btn start-btn${startOpen ? ' active-toggle' : ''}`}
        onClick={onToggleStart}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
          <rect x="1" y="1" width="16" height="16" fill="#c0c0c0" stroke="#000" />
          <rect x="2" y="2" width="7" height="7" fill="#ff0000" />
          <rect x="10" y="2" width="6" height="7" fill="#00ff00" />
          <rect x="2" y="10" width="7" height="6" fill="#0000ff" />
          <rect x="10" y="10" width="6" height="6" fill="#ffff00" />
        </svg>
        Start
      </button>

      {taskButtons.map((btn) => (
        <button
          key={btn.id}
          type="button"
          className={`w95-btn task-btn${btn.active ? ' active-toggle' : ''}`}
          onClick={btn.onClick}
        >
          {btn.icon}
          <span>{btn.title}</span>
        </button>
      ))}

      <div className="task-tray">
        <span className="clock">{clock}</span>
      </div>

      {startOpen ? (
        <div className="start-menu">
          <div className="start-brand">B-SKY 95</div>
          <div className="start-items">
            {[
              { key: 'compose', label: 'New Post' },
              { key: 'timeline', label: 'Home Timeline' },
              { key: 'feeds', label: 'Custom Feeds' },
              { key: 'profile', label: 'My Profile' },
            ].map((item) => (
              <div
                key={item.key}
                className="menu-item"
                onClick={() => onStartItem(item.key)}
              >
                <span className="menu-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                    <rect x="1" y="1" width="22" height="22" fill="#fff" />
                    <rect x="3" y="3" width="8" height="8" fill="#000080" />
                    <rect x="13" y="3" width="8" height="8" fill="#000080" />
                    <rect x="3" y="13" width="8" height="8" fill="#000080" />
                    <rect x="13" y="13" width="8" height="8" fill="#000080" />
                  </svg>
                </span>
                <span className="menu-label">{item.label}</span>
              </div>
            ))}
            <div className="menu-sep" />
            <div className="menu-item" onClick={() => onStartItem('about')}>
              <span className="menu-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                  <rect x="1" y="1" width="22" height="22" fill="#fff" />
                  <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#000080">?</text>
                </svg>
              </span>
              <span className="menu-label">About B-SKY 95</span>
            </div>
            {loggedIn ? (
              <div className="menu-item" onClick={() => onStartItem('logout')}>
                <span className="menu-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                    <rect x="1" y="1" width="22" height="22" fill="#fff" />
                    <path d="M5 19V5h7v3h2v4h-2V7H7v10h5v-4h2v4h-2v3z" fill="#008000" />
                  </svg>
                </span>
                <span className="menu-label">Log Out</span>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
