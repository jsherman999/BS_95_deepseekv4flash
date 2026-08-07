interface IconProps {
  size?: number
}

export function IconCompose({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" fill="#fff" />
      <rect x="4" y="4" width="20" height="24" fill="#fff" stroke="#000080" />
      <rect x="4" y="4" width="20" height="24" fill="#fff" />
      <rect x="2" y="2" width="22" height="26" fill="#fff" stroke="#000080" />
      <rect x="7" y="8" width="14" height="2" fill="#808080" />
      <rect x="7" y="12" width="14" height="2" fill="#808080" />
      <rect x="7" y="16" width="10" height="2" fill="#808080" />
      <polygon points="25,20 32,13 32,20" fill="#ffff00" stroke="#000" />
      <polygon points="25,20 26,27 32,20" fill="#fff" stroke="#000" />
      <polygon points="25,20 26,27 26,20" fill="#c00000" />
    </svg>
  )
}

export function IconTimeline({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" fill="#fff" />
      <rect x="6" y="6" width="18" height="16" fill="#fff" stroke="#000080" />
      <rect x="7" y="7" width="16" height="4" fill="#000080" />
      <rect x="8" y="13" width="14" height="2" fill="#808080" />
      <rect x="8" y="17" width="10" height="2" fill="#808080" />
      <circle cx="21" cy="24" r="6" fill="#000080" stroke="#fff" />
      <circle cx="21" cy="24" r="4" fill="#000080" />
      <polygon points="21,22 21,25 23.5,26.5" fill="#fff" />
    </svg>
  )
}

export function IconFeeds({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" fill="#fff" />
      <rect x="6" y="6" width="16" height="20" fill="#c0c0c0" stroke="#000080" />
      <rect x="8" y="8" width="12" height="16" fill="#fff" stroke="#000080" />
      <circle cx="14" cy="14" r="4" fill="#000080" />
      <circle cx="14" cy="14" r="2" fill="#fff" />
      <rect x="10" y="19" width="8" height="1.5" fill="#000080" />
      <rect x="10" y="21.5" width="8" height="1.5" fill="#000080" />
      <rect x="24" y="4" width="6" height="2" fill="#c0c0c0" stroke="#000080" />
      <rect x="24" y="10" width="6" height="2" fill="#c0c0c0" stroke="#000080" />
      <rect x="24" y="16" width="6" height="2" fill="#c0c0c0" stroke="#000080" />
      <rect x="24" y="22" width="6" height="2" fill="#c0c0c0" stroke="#000080" />
    </svg>
  )
}

export function IconProfile({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" fill="#fff" />
      <circle cx="16" cy="11" r="6" fill="#000080" />
      <circle cx="16" cy="11" r="5" fill="#000080" />
      <path d="M16 18c-7 0-10 6-10 10h20c0-4-3-10-10-10z" fill="#000080" />
    </svg>
  )
}

export function IconButterfly({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" fill="#0a7dff" />
      <path
        d="M16 9c-2-3-6-4-8-3-1 1-1 4 1 5 2 1 4 1 5 3l2 4 2-4c1-2 3-2 5-3 2-1 2-4 1-5-2-1-6 0-8 3z"
        fill="#fff"
      />
      <path
        d="M16 9c2-3 6-4 8-3"
        fill="none"
        stroke="#0a7dff"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function IconComposeSm({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <rect x="1" y="1" width="9" height="12" fill="#fff" stroke="#000080" />
      <rect x="3" y="3" width="5" height="1" fill="#808080" />
      <rect x="3" y="5" width="5" height="1" fill="#808080" />
      <rect x="3" y="7" width="4" height="1" fill="#808080" />
      <polygon points="10,6 13,3 13,6" fill="#ffff00" stroke="#000" />
      <polygon points="10,6 10,10 13,6" fill="#fff" stroke="#000" />
    </svg>
  )
}

export function IconTimelineSm({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <rect x="2" y="1" width="8" height="8" fill="#fff" stroke="#000080" />
      <rect x="2" y="1" width="8" height="2" fill="#000080" />
      <rect x="3" y="4.5" width="6" height="1" fill="#808080" />
      <rect x="3" y="6.5" width="4" height="1" fill="#808080" />
      <circle cx="10" cy="11" r="2.5" fill="#000080" />
    </svg>
  )
}

export function IconFeedsSm({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <rect x="2" y="2" width="8" height="10" fill="#fff" stroke="#000080" />
      <circle cx="6" cy="6" r="2" fill="#000080" />
      <rect x="4" y="9" width="4" height="1" fill="#000080" />
      <rect x="4" y="10.5" width="4" height="1" fill="#000080" />
    </svg>
  )
}

export function IconProfileSm({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <circle cx="7" cy="4.5" r="3" fill="#000080" />
      <path d="M7 8c-3.5 0-5 3-5 5h10c0-2-1.5-5-5-5z" fill="#000080" />
    </svg>
  )
}

export function IconHeart({ size = 12 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden>
      <path d="M6 11S1 7.5 1 4.5 3.5 1 6 3C8.5 1 11 2 11 4.5S6 11 6 11z" fill="#d00000" />
    </svg>
  )
}

export function IconRepeat({ size = 12 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden>
      <path
        d="M3 3h5v2L11 2 8 0v2H2v3h1zM9 9H4V7L1 10l3 3v-2h6V8H9z"
        fill="#008000"
      />
    </svg>
  )
}
