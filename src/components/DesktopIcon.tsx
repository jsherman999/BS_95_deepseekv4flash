import type { ReactNode } from 'react'

interface DesktopIconProps {
  label: string
  icon: ReactNode
  selected?: boolean
  disabled?: boolean
  onOpen: () => void
}

export function DesktopIcon({ label, icon, selected, disabled, onOpen }: DesktopIconProps) {
  return (
    <button
      type="button"
      className={`desktop-icon${disabled ? ' disabled' : ''}${selected ? ' selected' : ''}`}
      onDoubleClick={() => !disabled && onOpen()}
      onClick={() => !disabled && onOpen()}
      style={{
        background: 'none',
        border: 'none',
        padding: 4,
        cursor: disabled ? 'not-allowed' : 'default',
        fontFamily: 'inherit',
      }}
    >
      <span className="icon-box">{icon}</span>
      <span className="label">{label}</span>
    </button>
  )
}
