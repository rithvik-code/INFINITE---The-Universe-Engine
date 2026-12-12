import { useEffect, useState } from 'react'
import type { EpicImage } from '../lib/api'
import type { Planet, SectionId } from '../types'
import { Icon } from './Icon'

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value mono">
        {value}
        {unit && <em>{unit}</em>}
      </span>
    </div>
  )
}

function Signal() {
  const [seed, setSeed] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setSeed((value) => (value + 1) % 12), 1600)
    return () => window.clearInterval(timer)
  }, [])
  const values = [8, 14, 9, 18, 12, 22, 15, 20, 11, 17, 9, 13]
  return (
    <div className="signal" aria-hidden="true">
      <svg viewBox="0 0 220 42" preserveAspectRatio="none">
        <defs>
          <linearGradient id="signal-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00d9ff" stopOpacity=".26" />
            <stop offset="100%" stopColor="#00d9ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M0 30 ${values
            .map((value, index) => {
              const shifted = values[(index + seed) % values.length]
              return `L${index * 20} ${36 - shifted - (index % 3) * 2}`
            })
            .join(' ')} L220 42 L0 42 Z`}
          fill="url(#signal-fill)"
        />
        <path
          d={`M0 30 ${values
            .map((value, index) => {
              const shifted = values[(index + seed) % values.length]
              return `L${index * 20} ${36 - shifted - (index % 3) * 2}`
            })
            .join(' ')}`}
          fill="none"
          stroke="#00d9ff"
          strokeOpacity=".6"
          strokeWidth="1"
        />
      </svg>
      <div className="signal-meta mono">
        <span>ORBITAL TELEMETRY</span>
        <span className="pulse-text">REFERENCE</span>
      </div>
    </div>
  )
}

function WorldHeader({ planet }: { planet: Planet }) {
  return (
    <div className="inspector-world">
      <div className="inspector-thumb" style={{ backgroundImage: `url(${planet.texture})` }}>
        <span />
      </div>
      <div className="inspector-world-copy">
        <span className="eyebrow mono">SELECTED WORLD</span>
        <h2>{planet.name}</h2>
        <p>{planet.subtitle}</p>
      </div>
      <span className="inspector-id mono">{planet.id.slice(0, 3).toUpperCase()}-0{planet.id.length}</span>
    </div>
  )
}

function MiniOrbit({ active }: { active: string }) {
  const order = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
  return (
    <div className="mini-orbit">
      <div className="mini-orbit-sun" />
      {order.map((id, index) => (
        <span
          key={id}
          className={`mini-orbit-ring ${active === id ? 'is-active' : ''}`}
          style={{
            width: `${18 + index * 9}%`,
            height: `${18 + index * 9}%`,
          }}
        />
      ))}
      <span className="mini-orbit-label mono">ORBITAL PLANE / TOP VIEW</span>
    </div>
  )
}

export function Inspector({
  section,
  planet,
  onNavigate,
  onOpenPlanet,
  onCompare,
  onOpenRovers,
  epic,
  earthLayers,
  onToggleEarthLayer,
  scaleMode,
  onScaleMode,
}: {
  section: SectionId
  planet: Planet
  onNavigate: (section: SectionId) => void
  onOpenPlanet: (id: string) => void
  onCompare: () => void
  onOpenRovers: () => void
  epic: EpicImage | null
  earthLayers: { clouds: boolean; night: boolean }
  onToggleEarthLayer: (layer: 'clouds' | 'night') => void
  scaleMode: 'visual' | 'scientific'
  onScaleMode: (mode: 'visual' | 'scientific') => void
}) {
  const massLabel =
    planet.massEarth >= 1
      ? `${planet.massEarth.toLocaleString(undefined, { maximumFractionDigits: 1 })}×`
      : `${planet.massEarth}×`

  return (
    <aside className="inspector">
      <div className="inspector-topline mono">
        <span>OBJECT INSPECTOR</span>
        <span>{section === 'universe' ? 'LIVE VIEW' : 'TELEMETRY'}</span>
      </div>
      <WorldHeader planet={planet} />
      <div className="inspector-body">
        <div className="stat-grid">
          <Stat label="Radius" value={planet.radiusKm.toLocaleString()} unit=" km" />
          <Stat label="Mass" value={massLabel} unit=" M⊕" />
          <Stat label="Gravity" value={planet.gravity.toFixed(2)} unit=" m/s²" />
          <Stat label="Avg temp" value={`${planet.avgTempC > 0 ? '+' : ''}${planet.avgTempC}`} unit=" °C" />
          <Stat
            label="Orbit"
            value={planet.orbitalPeriodDays === 0 ? '—' : planet.orbitalPeriodDays.toLocaleString()}
            unit={planet.orbitalPeriodDays === 0 ? '' : ' d'}
          />
          <Stat
            label="Rotation"
            value={Math.abs(planet.rotationPeriodHours).toLocaleString(undefined, { maximumFractionDigits: 1 })}
            unit=" h"
          />
          <Stat
            label="Solar distance"
            value={planet.distanceAU === 0 ? '—' : planet.distanceAU.toFixed(2)}
            unit={planet.distanceAU === 0 ? '' : ' AU'}
          />
          <Stat label="Moons" value={planet.moons.length > 0 ? String(planet.moons.length) : '0'} unit=" listed" />
        </div>

        {section === 'solar' && (
          <>
            <div className="scale-switch">
              <div>
                <span className="eyebrow mono">ORBITAL SCALE</span>
                <p>
                  {scaleMode === 'visual'
                    ? 'Compressed distances · enlarged radii'
                    : 'True relative radii · log-compressed distances'}
                </p>
              </div>
              <div className="segmented">
                <button
                  className={scaleMode === 'visual' ? 'is-active' : ''}
                  onClick={() => onScaleMode('visual')}
                >
                  Visual
                </button>
                <button
                  className={scaleMode === 'scientific' ? 'is-active' : ''}
                  onClick={() => onScaleMode('scientific')}
                >
                  Scientific
                </button>
              </div>
            </div>
            <MiniOrbit active={planet.id} />
          </>
        )}

        <div className="inspector-description">
          <span className="eyebrow mono">SURFACE / PROFILE</span>
          <p>{planet.description}</p>
        </div>

        <div className="fact-strip">
          <span className="fact-icon">
            <Icon name="info" size={15} />
          </span>
          <p>{planet.fact}</p>
        </div>

        {section === 'earth' && (
          <div className="epic-card">
            <div className="epic-head">
              <span className="eyebrow mono">NASA EPIC · LATEST</span>
              <span className={`status-pill ${epic ? 'is-live' : 'is-muted'}`}>
                {epic ? 'AVAILABLE' : 'NOT AVAILABLE'}
              </span>
            </div>
            <div className="epic-image" style={epic ? { backgroundImage: `url(${epic.image})` } : undefined}>
              {!epic && <span className="mono">EPIC IMAGE LINK PENDING</span>}
            </div>
            <div className="epic-meta mono">
              <span>{epic ? epic.date.slice(0, 16) + ' UTC' : 'NO OBSERVATION LOADED'}</span>
              <span>DSCOVR / EPIC</span>
            </div>
            <p className="source-note">
              {epic
                ? 'Full-disc Earth image from NASA EPIC. Not a live video feed.'
                : 'The NASA EPIC service could not be reached. Earth textures remain available.'}
            </p>
          </div>
        )}

        {section === 'universe' && (
          <>
            <Signal />
            <button className="side-mission" onClick={() => onNavigate('mars')}>
              <span className="side-mission-image" style={{ backgroundImage: 'url(images/curiosity-selfie.jpg)' }} />
              <span className="side-mission-copy">
                <span className="eyebrow mono">MISSION CONTROL</span>
                <strong>Curiosity Rover</strong>
                <span className="mono">
                  <i className="tiny-dot" /> ACTIVE · GALE CRATER
                </span>
              </span>
              <Icon name="arrow" size={16} />
            </button>
          </>
        )}

        {section === 'mars' && (
          <button className="side-mission" onClick={onOpenRovers}>
            <span className="side-mission-image" style={{ backgroundImage: 'url(images/perseverance-selfie.jpg)' }} />
            <span className="side-mission-copy">
              <span className="eyebrow mono">SURFACE ARCHIVE</span>
              <strong>Rover imagery</strong>
              <span className="mono">CURIOSITY · PERSEVERANCE</span>
            </span>
            <Icon name="arrow" size={16} />
          </button>
        )}

        {section === 'earth' && (
          <div className="layer-controls">
            <div className="layer-head">
              <span className="eyebrow mono">RENDER LAYERS</span>
              <Icon name="layers" size={15} />
            </div>
            <label className={`layer-toggle ${earthLayers.clouds ? 'is-on' : ''}`}>
              <span>Cloud layer</span>
              <input
                type="checkbox"
                checked={earthLayers.clouds}
                onChange={() => onToggleEarthLayer('clouds')}
              />
              <i />
            </label>
            <label className={`layer-toggle ${earthLayers.night ? 'is-on' : ''}`}>
              <span>Night-side lights</span>
              <input
                type="checkbox"
                checked={earthLayers.night}
                onChange={() => onToggleEarthLayer('night')}
              />
              <i />
            </label>
            <p className="source-note">
              Day and night textures are fixed reference maps. They are not a live satellite view.
            </p>
          </div>
        )}

        <div className="inspector-actions">
          <button className="btn btn-primary" onClick={() => onOpenPlanet(planet.id)}>
            {section === 'earth' ? 'Explore Earth in 3D' : section === 'mars' ? 'Explore Mars in 3D' : 'Travel to world'}
            <Icon name="arrow" size={15} />
          </button>
          <button className="btn btn-ghost" onClick={onCompare}>
            <Icon name="compare" size={15} />
            Compare
          </button>
        </div>
        <div className="inspector-source mono">
          <span>SOURCE / NASA FACT SHEETS · JPL SSD</span>
          <button onClick={() => onNavigate('observatory')} aria-label="Open observatory">
            <Icon name="external" size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}
