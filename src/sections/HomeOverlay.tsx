import type { SectionId } from '../types'
import { Icon } from '../components/Icon'

export function HomeOverlay({
  onNavigate,
  onSearch,
  scaleMode,
  onScaleMode,
}: {
  onNavigate: (section: SectionId) => void
  onSearch: () => void
  scaleMode: 'visual' | 'scientific'
  onScaleMode: (mode: 'visual' | 'scientific') => void
}) {
  return (
    <>
      <div className="home-copy">
        <div className="home-eyebrow mono">
          <span className="tiny-dot" />
          SOL SYSTEM / ORBITAL OUTPOST
          <span>EPOCH 2026.346</span>
        </div>
        <h1>
          EXPLORE
          <br />
          BEYOND WHAT
          <br />
          <span>YOU KNOW.</span>
        </h1>
        <p className="home-lede">
          An interactive universe engine built on real astronomical data.
          Navigate the solar system, trace distant exoplanets and inspect the
          machines exploring our cosmic neighbourhood.
        </p>
        <div className="home-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('solar')}>
            Enter the solar system <Icon name="arrow" size={15} />
          </button>
          <button className="btn btn-ghost" onClick={() => onNavigate('deep-space')}>
            Open deep field
          </button>
        </div>
        <div className="home-metrics">
          <div>
            <strong className="mono">08</strong>
            <span className="mono">PLANETS</span>
          </div>
          <div>
            <strong className="mono">180</strong>
            <span className="mono">EXOPLANETS</span>
          </div>
          <div>
            <strong className="mono">03</strong>
            <span className="mono">NASA MODELS</span>
          </div>
          <div>
            <strong className="mono">07</strong>
            <span className="mono">DEEP OBJECTS</span>
          </div>
        </div>
        <button className="home-search-hint" onClick={onSearch}>
          <Icon name="search" size={14} />
          <span>Search the known universe</span>
          <span className="keycap">/</span>
        </button>
      </div>

      <div className="home-reticle" aria-hidden="true">
        <span className="reticle-circle" />
        <span className="reticle-tick top" />
        <span className="reticle-tick bottom" />
        <span className="reticle-tick left" />
        <span className="reticle-tick right" />
        <span className="reticle-tag mono">OBJ / TERRA-03</span>
        <span className="reticle-tag right mono">LOCK 99.2%</span>
      </div>

      <div className="view-stamp mono">
        <span className="view-stamp-dot" />
        REAL-TIME 3D RENDER
        <span className="dim">REFERENCE EPHEMERIS</span>
      </div>
    </>
  )
}

export function SolarOverlay({
  selected,
  onReset,
  autoRotate,
  onToggleAutoRotate,
  scaleMode,
  onScaleMode,
  onCompare,
}: {
  selected: string
  onReset: () => void
  autoRotate: boolean
  onToggleAutoRotate: () => void
  scaleMode: 'visual' | 'scientific'
  onScaleMode: (mode: 'visual' | 'scientific') => void
  onCompare: () => void
}) {
  return (
    <>
      <div className="solar-title">
        <span className="eyebrow mono">02 / HELIOCENTRIC CARTOGRAPHY</span>
        <h1>Solar System</h1>
        <p className="mono">SUN + 8 PLANETS · {selected.toUpperCase()} SELECTED</p>
      </div>

      <div className="solar-toolbar panel">
        <div className="segmented">
          <button className={scaleMode === 'visual' ? 'is-active' : ''} onClick={() => onScaleMode('visual')}>Visual</button>
          <button className={scaleMode === 'scientific' ? 'is-active' : ''} onClick={() => onScaleMode('scientific')}>Scientific</button>
        </div>
        <div className="toolbar-divider" />
        <button className="toolbar-button" onClick={onReset} title="Reset camera (R)">
          <Icon name="reset" size={15} /> Reset
        </button>
        <button className={`toolbar-button ${autoRotate ? 'is-active' : ''}`} onClick={onToggleAutoRotate} title="Toggle camera drift">
          <Icon name={autoRotate ? 'pause' : 'play'} size={14} /> Drift
        </button>
        <button className="toolbar-button" onClick={onCompare} title="Compare worlds">
          <Icon name="compare" size={15} /> Compare
        </button>
      </div>

      <div className="scale-warning mono">
        <Icon name="info" size={13} />
        {scaleMode === 'visual'
          ? 'DISTANCES COMPRESSED · RADII EXAGGERATED'
          : 'RADII TRUE RELATIVE · DISTANCES LOG-COMPRESSED'}
      </div>

      <div className="solar-controls mono">
        <span>DRAG / ROTATE</span>
        <span>SCROLL / ZOOM</span>
        <span>CLICK / FOCUS</span>
        <span className="dim">ORBITS ARE REFERENCE POSITIONS, NOT CURRENT EPHEMERIDES</span>
      </div>
    </>
  )
}
