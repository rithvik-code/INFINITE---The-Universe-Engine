import { useEffect, useState } from 'react'
import { Icon } from './Icon'

export function Header({
  onSearch,
  onSettings,
  soundOn,
  onToggleSound,
  mode,
}: {
  onSearch: () => void
  onSettings: () => void
  soundOn: boolean
  onToggleSound: () => void
  mode: string
}) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const time = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'UTC',
  })
  const date = now.toISOString().slice(0, 10)

  return (
    <header className="site-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="13.2" fill="none" stroke="currentColor" strokeOpacity=".3" />
            <ellipse cx="20" cy="20" rx="17" ry="5.8" fill="none" stroke="currentColor" transform="rotate(-34 20 20)" />
            <ellipse cx="20" cy="20" rx="17" ry="5.8" fill="none" stroke="currentColor" opacity=".38" transform="rotate(34 20 20)" />
            <circle cx="20" cy="20" r="3.1" fill="currentColor" />
            <circle cx="31.6" cy="8.5" r="1.4" fill="currentColor" />
          </svg>
        </div>
        <div className="brand-type">
          <div className="brand-name">
            INFINITE<span className="brand-dot">.</span>
          </div>
          <div className="brand-sub mono">THE UNIVERSE ENGINE</div>
        </div>
      </div>

      <div className="header-center">
        <span className="header-status-dot" />
        <span className="mono header-status">NASA OPEN DATA LINK</span>
        <span className="header-sep" />
        <span className="mono header-mode">{mode.toUpperCase()} MODE</span>
      </div>

      <div className="header-right">
        <div className="header-clock mono">
          <span className="clock-time">{time}</span>
          <span className="clock-zone">UTC</span>
          <span className="clock-date">{date}</span>
        </div>
        <button className="icon-button" onClick={onToggleSound} aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'} title={soundOn ? 'Mute ambience' : 'Enable ambience'}>
          <Icon name={soundOn ? 'volume' : 'mute'} size={17} />
        </button>
        <button className="icon-button" onClick={onSearch} aria-label="Open search" title="Search ( / )">
          <Icon name="search" size={17} />
        </button>
        <button className="icon-button" onClick={onSettings} aria-label="Open settings" title="Settings">
          <Icon name="settings" size={17} />
        </button>
      </div>
    </header>
  )
}
