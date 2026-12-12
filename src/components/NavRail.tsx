import type { IconName } from './Icon'
import { Icon } from './Icon'
import type { SectionId } from '../types'

const NAV: { id: SectionId; label: string; meta: string; icon: IconName }[] = [
  { id: 'universe', label: 'Universe', meta: 'Overview', icon: 'universe' },
  { id: 'solar', label: 'Solar System', meta: '8 worlds', icon: 'solar' },
  { id: 'exoplanets', label: 'Exoplanets', meta: 'NASA archive', icon: 'exoplanets' },
  { id: 'earth', label: 'Earth', meta: 'Observation', icon: 'earth' },
  { id: 'mars', label: 'Mars', meta: 'Rover data', icon: 'mars' },
  { id: 'spacecraft', label: 'Spacecraft', meta: '3D models', icon: 'spacecraft' },
  { id: 'deep-space', label: 'Deep Space', meta: 'Image atlas', icon: 'deep-space' },
  { id: 'observatory', label: 'Observatory', meta: 'Time & light', icon: 'observatory' },
  { id: 'mission-control', label: 'Mission Control', meta: 'Directory', icon: 'mission-control' },
]

export function NavRail({
  active,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  active: SectionId
  onNavigate: (section: SectionId) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  return (
    <>
      {mobileOpen && <div className="mobile-nav-scrim" onClick={onCloseMobile} />}
      <nav className={`nav-rail ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
        <div className="nav-rail-head">
          <span className="nav-kicker mono">NAVIGATION</span>
          <span className="nav-index mono">09 / SECTORS</span>
        </div>
        <div className="nav-list">
          {NAV.map((item, index) => (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? 'is-active' : ''}`}
              onClick={() => {
                onNavigate(item.id)
                onCloseMobile()
              }}
              title={item.label}
            >
              <span className="nav-number mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="nav-icon">
                <Icon name={item.icon} size={19} />
              </span>
              <span className="nav-copy">
                <span className="nav-label">{item.label}</span>
                <span className="nav-meta mono">{item.meta}</span>
              </span>
              <span className="nav-active-mark" />
            </button>
          ))}
        </div>
        <div className="nav-rail-foot">
          <button className="nav-collapse" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}>
            <Icon name={collapsed ? 'chevron' : 'collapse'} size={15} />
            <span>{collapsed ? '' : 'COLLAPSE RAIL'}</span>
          </button>
          <div className="nav-coordinates mono">
            <span>GRID 00.000</span>
            <span>SYS / ONLINE</span>
          </div>
        </div>
      </nav>
    </>
  )
}
