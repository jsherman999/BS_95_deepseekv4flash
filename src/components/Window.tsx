import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'

export interface WindowFrameProps {
  title: string
  x: number
  y: number
  w: number
  h: number
  z: number
  active: boolean
  icon?: ReactNode
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onMove: (x: number, y: number) => void
  children: ReactNode
}

const MIN_X = 2
const MIN_Y = 2

export function WindowFrame({
  title,
  x,
  y,
  w,
  h,
  z,
  active,
  icon,
  onFocus,
  onClose,
  onMinimize,
  onMove,
  children,
}: WindowFrameProps) {
  const [maximized, setMaximized] = useState(false)
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null)
  const dragRef = useRef<{
    dx: number
    dy: number
    nx: number
    ny: number
    moving: boolean
  } | null>(null)

  function onTitleDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (maximized || (e.target as HTMLElement).closest('.title-btn')) return
    onFocus()
    dragRef.current = {
      dx: e.clientX - x,
      dy: e.clientY - y,
      nx: x,
      ny: y,
      moving: false,
    }
    const owner = e.currentTarget.ownerDocument
    function trackMove(ev: globalThis.PointerEvent) {
      if (!dragRef.current) return
      dragRef.current.moving = true
      dragRef.current.nx = Math.max(MIN_X, ev.clientX - dragRef.current.dx)
      dragRef.current.ny = Math.max(MIN_Y, ev.clientY - dragRef.current.dy)
      setDraft({ x: dragRef.current.nx, y: dragRef.current.ny })
    }
    function onUp() {
      const d = dragRef.current
      if (d && d.moving) {
        onMove(d.nx, d.ny)
      }
      dragRef.current = null
      setDraft(null)
      owner.removeEventListener('pointermove', trackMove)
      owner.removeEventListener('pointerup', onUp)
    }
    owner.addEventListener('pointermove', trackMove)
    owner.addEventListener('pointerup', onUp)
  }

  const displayX = draft?.x ?? x
  const displayY = draft?.y ?? y

  const style: React.CSSProperties = maximized
    ? { left: 0, top: 0, width: '100vw', height: 'calc(100vh - 30px)', zIndex: z }
    : {
        left: displayX,
        top: displayY,
        width: w,
        height: h,
        zIndex: z,
      }

  return (
    <div
      className={`window${maximized ? ' maximized' : ''}`}
      style={style}
      onPointerDown={onFocus}
    >
      <div
        className={`title-bar${active ? '' : ' inactive'}`}
        onPointerDown={onTitleDown}
        onDoubleClick={() => setMaximized((m) => !m)}
      >
        {icon}
        <span className="title-text">{title}</span>
        <button
          type="button"
          className="title-btn"
          aria-label="Minimize"
          onClick={onMinimize}
        >
          &#95;
        </button>
        <button
          type="button"
          className="title-btn"
          aria-label="Maximize"
          onClick={() => setMaximized((m) => !m)}
        >
          &#9633;
        </button>
        <button type="button" className="title-btn" aria-label="Close" onClick={onClose}>
          &#10005;
        </button>
      </div>
      <div className="window-content">{children}</div>
    </div>
  )
}
