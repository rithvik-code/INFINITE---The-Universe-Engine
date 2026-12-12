import { PLANETS } from '../data/solarSystem'

export function PlanetDock({
  selected,
  onSelect,
}: {
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="planet-dock">
      <div className="dock-arc" />
      <div className="dock-head">
        <span className="mono">WORLD INDEX</span>
        <span className="mono dim">DRAG · SCROLL · CLICK TO TRAVEL</span>
      </div>
      <div className="dock-worlds">
        {PLANETS.map((planet) => (
          <button
            key={planet.id}
            className={`dock-world ${selected === planet.id ? 'is-active' : ''}`}
            onClick={() => onSelect(planet.id)}
            title={`Travel to ${planet.name}`}
          >
            <span
              className={`dock-planet ${planet.id === 'saturn' ? 'has-ring' : ''}`}
              style={{ backgroundImage: `url(${planet.texture})` }}
            />
            <span className="dock-name">{planet.name}</span>
            <span className="dock-orbit mono">{planet.distanceAU.toFixed(2)} AU</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function MobileNavButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="mobile-nav-button" onClick={onClick} aria-label="Open navigation">
      <span />
      <span />
      <span />
    </button>
  )
}
