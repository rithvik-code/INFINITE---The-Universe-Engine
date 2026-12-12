import type { SVGProps } from 'react'

type IconName =
  | 'universe'
  | 'solar'
  | 'exoplanets'
  | 'earth'
  | 'mars'
  | 'spacecraft'
  | 'deep-space'
  | 'observatory'
  | 'mission-control'
  | 'search'
  | 'settings'
  | 'close'
  | 'arrow'
  | 'chevron'
  | 'play'
  | 'pause'
  | 'reset'
  | 'expand'
  | 'collapse'
  | 'layers'
  | 'volume'
  | 'mute'
  | 'compare'
  | 'info'
  | 'external'
  | 'keyboard'
  | 'orbit'
  | 'crosshair'

const paths: Record<IconName, React.ReactNode> = {
  universe: (
    <>
      <circle cx="12" cy="12" r="2.2" />
      <ellipse cx="12" cy="12" rx="9" ry="4.1" transform="rotate(-28 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4.1" transform="rotate(28 12 12)" />
      <circle cx="20" cy="7.4" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  solar: (
    <>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 2.5v2.1M12 19.4v2.1M2.5 12h2.1M19.4 12h2.1M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" />
      <circle cx="12" cy="12" r="8.2" opacity="0.35" />
    </>
  ),
  exoplanets: (
    <>
      <circle cx="11" cy="12" r="5.2" />
      <path d="M5.9 10.7h10.2M5.9 13.3h10.2M11 6.8c2.8 3.2 2.8 7.2 0 10.4M11 6.8c-2.8 3.2-2.8 7.2 0 10.4" />
      <circle cx="19.2" cy="5.6" r="1.5" />
      <path d="M15.4 8.2l2.3-1.4" />
    </>
  ),
  earth: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M4.2 10.2c2.2-.9 3.6.2 5.4.1 1.3 0 2.2-1 3.2-1.4 1.8-.7 3.1.4 4.1 1.2M6.1 15.6c1.2-.6 2.1-.1 3.2.5 1.4.8 2.1 1.8 2.3 3.2M15.8 4.5c-.5 1.8.6 2.3 1.4 3.5.7 1.1.3 2.3-.7 3.1-1.2 1-2.5.1-3.5 1.2" />
    </>
  ),
  mars: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M6 8.6c1.6-.2 2.9.4 3.9 1.7 1 1.4 2.3 1.6 3.9 1.1 1.3-.4 2.4-1.2 3.7-.7M8.5 16.7c1.1-1 2.2-1.1 3.5-.8 1.3.3 2.3.2 3.2-.8M12.5 3.7c-.2 1.2.3 2.4 1.3 3" />
    </>
  ),
  spacecraft: (
    <>
      <path d="M12 3.5l2.4 4.2v4.6L12 15.1l-2.4-2.8V7.7L12 3.5z" />
      <path d="M7.2 8.1l2.4 2v3.5l-2.4-1.3V8.1zM16.8 8.1l-2.4 2v3.5l2.4-1.3V8.1z" />
      <path d="M9.2 15.6l-2.5 4.8M14.8 15.6l2.5 4.8M10.5 15.9h3" />
      <circle cx="12" cy="9.3" r="1.2" />
    </>
  ),
  'deep-space': (
    <>
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9.4" ry="3" transform="rotate(18 12 12)" opacity="0.8" />
      <ellipse cx="12" cy="12" rx="6.8" ry="2.1" transform="rotate(-28 12 12)" opacity="0.55" />
      <path d="M3.5 3.8l1.6 1.6M19 19l1.5 1.5M20.2 4.3l-1.4 1.4M4 18.5l-1.3 1.3" />
    </>
  ),
  observatory: (
    <>
      <path d="M4 19.5h16M6.4 19.5l1.8-6.1h5.2l-1.8 6.1M8.9 13.4l7-5.1M14.2 6.2l4.5 2.1-2.1 3.3-4.8-2.5 2.4-2.9zM6.9 16.4l-1.2 2.9M15.3 16.4l1.2 2.9" />
    </>
  ),
  'mission-control': (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  search: (
    <>
      <circle cx="10.6" cy="10.6" r="6.2" />
      <path d="M15.2 15.2L21 21" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.6v.2h-4V21a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 00.3-1.9A1.7 1.7 0 003 14.1H2.8v-4H3a1.7 1.7 0 001.6-1 1.7 1.7 0 00-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 009 4.6a1.7 1.7 0 001-1.6v-.2h4V3a1.7 1.7 0 001 1.6 1.7 1.7 0 001.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 00-.3 1.9 1.7 1.7 0 001.6 1h.2v4H21a1.7 1.7 0 00-1.6 1z" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
  arrow: <path d="M4 12h16M14 6l6 6-6 6" />,
  chevron: <path d="M8 4l8 8-8 8" />,
  play: <path d="M8 5l11 7-11 7V5z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  reset: (
    <>
      <path d="M4.5 9.2A8 8 0 1112 20" />
      <path d="M4.5 4.5v5h5" />
    </>
  ),
  expand: <path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5" />,
  collapse: <path d="M4 9h5V4M20 9h-5V4M15 20v-5h5M9 20v-5H4" />,
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 12l9 5 9-5M3 16l9 5 9-5" opacity="0.55" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4V9z" />
      <path d="M16 9a4.2 4.2 0 010 6M18.5 6.5a8 8 0 010 11" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4V9z" />
      <path d="M16 9l5 6M21 9l-5 6" />
    </>
  ),
  compare: (
    <>
      <path d="M4 20V7M20 20V4M10 20V12M14 20V9" />
      <path d="M2.5 20.5h19" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 10.8v5.2" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  external: <path d="M13 4h7v7M20 4l-9 9M18 14v6H4V6h6" />,
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6 10h.1M9 10h.1M12 10h.1M15 10h.1M18 10h.1M7 14h10" />
    </>
  ),
  orbit: (
    <>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-32 12 12)" />
      <circle cx="19.3" cy="7.4" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  crosshair: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
    </>
  ),
}

export function Icon({
  name,
  size = 18,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  )
}

export type { IconName }
