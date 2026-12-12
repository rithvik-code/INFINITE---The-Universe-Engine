import type { SectionId } from '../types'

const labels: Record<SectionId, string> = {
  universe: 'UNIVERSE / OVERVIEW',
  solar: 'SOL / ORBITAL CARTOGRAPHY',
  exoplanets: 'ARCHIVE / CONFIRMED WORLDS',
  earth: 'TERRA / OBSERVATION PLATFORM',
  mars: 'MARS / SURFACE OPERATIONS',
  spacecraft: 'HANGAR / NASA GEOMETRY',
  'deep-space': 'DEEP FIELD / IMAGE ATLAS',
  observatory: 'OBSERVATORY / TIME DOMAIN',
  'mission-control': 'OPERATIONS / MISSION DIRECTORY',
}

export function StatusBar({
  section,
  frame,
}: {
  section: SectionId
  frame: number
}) {
  return (
    <div className="status-bar mono">
      <div className="status-left">
        <span className="status-id">INF // 001</span>
        <span className="status-divider" />
        <span>{labels[section]}</span>
      </div>
      <div className="status-right">
        <span>FRAME {String(frame).padStart(4, '0')}</span>
        <span className="status-divider" />
        <span>PIXEL RATIO / ADAPTIVE</span>
        <span className="status-divider" />
        <span className="status-ok">SYS ONLINE</span>
      </div>
    </div>
  )
}
