import type { EpicImage } from '../lib/api'
import { Icon } from '../components/Icon'

export function EarthSection({
  epic,
  onToggleEarthLayer,
  earthLayers,
  onOpenObservatory,
}: {
  epic: EpicImage | null
  onToggleEarthLayer: (layer: 'clouds' | 'night') => void
  earthLayers: { clouds: boolean; night: boolean }
  onOpenObservatory: () => void
}) {
  return (
    <div className="section-page earth-page">
      <div className="page-header earth-page-header">
        <div>
          <span className="eyebrow mono">05 / TERRA · OBSERVATION PLATFORM</span>
          <h1>Earth</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-live">ORBITAL VIEW</span>
          <span className="mono">1.000 AU / 29.78 KM/S</span>
        </div>
      </div>

      <aside className="earth-vitals panel">
        <div className="panel-title-row">
          <span className="mono">PLANETARY VITALS</span>
          <span className="mono dim">REFERENCE</span>
        </div>
        <div className="earth-vital-grid">
          <div><span className="mono">EQUATORIAL RADIUS</span><strong className="mono">6,378 km</strong></div>
          <div><span className="mono">MEAN RADIUS</span><strong className="mono">6,371 km</strong></div>
          <div><span className="mono">SURFACE GRAVITY</span><strong className="mono">9.81 m/s²</strong></div>
          <div><span className="mono">AXIAL TILT</span><strong className="mono">23.44°</strong></div>
          <div><span className="mono">DAY LENGTH</span><strong className="mono">23h 56m</strong></div>
          <div><span className="mono">ORBITAL PERIOD</span><strong className="mono">365.25 d</strong></div>
        </div>
        <div className="earth-atmo">
          <span className="eyebrow mono">ATMOSPHERE</span>
          <div className="atmo-bars">
            <div><span className="mono">N₂</span><i style={{ width: '78%' }} /><em className="mono">78.08%</em></div>
            <div><span className="mono">O₂</span><i style={{ width: '20.9%' }} /><em className="mono">20.95%</em></div>
            <div><span className="mono">Ar</span><i style={{ width: '1%' }} /><em className="mono">0.93%</em></div>
          </div>
        </div>
        <a className="text-link mono" href="https://science.nasa.gov/earth/" target="_blank" rel="noreferrer">
          NASA EARTH SCIENCE <Icon name="external" size={12} />
        </a>
      </aside>

      <div className="earth-observation panel">
        <div className="panel-title-row">
          <span className="mono">OBSERVATION LAYERS</span>
          <span className="source-note">REFERENCE MOSAICS · NOT LIVE SATELLITE DATA</span>
        </div>
        <div className="earth-observation-grid">
          <button className="observation-card is-wide" onClick={() => onToggleEarthLayer('clouds')}>
            <div className="observation-image clouds">
              <span className="obs-date mono">REFERENCE / CLOUDS</span>
            </div>
            <div className="observation-copy">
              <span className="eyebrow mono">ATMOSPHERE · CLOUD LAYER</span>
              <strong>Cloud cover</strong>
              <span className={`mono ${earthLayers.clouds ? 'status-ok' : 'dim'}`}>{earthLayers.clouds ? 'LAYER ON' : 'LAYER OFF'}</span>
            </div>
          </button>
          <button className="observation-card" onClick={() => onToggleEarthLayer('night')}>
            <div className="observation-image night">
              <span className="obs-date mono">REFERENCE / NIGHT</span>
            </div>
            <div className="observation-copy">
              <span className="eyebrow mono">SURFACE · NIGHT LIGHTS</span>
              <strong>Night side</strong>
              <span className={`mono ${earthLayers.night ? 'status-ok' : 'dim'}`}>{earthLayers.night ? 'LAYER ON' : 'LAYER OFF'}</span>
            </div>
          </button>
          <button className="observation-card" onClick={onOpenObservatory}>
            <div className="observation-image epic" style={epic ? { backgroundImage: `url(${epic.image})` } : undefined}>
              <span className="obs-date mono">{epic ? epic.date.slice(0, 10) : 'LINK PENDING'}</span>
            </div>
            <div className="observation-copy">
              <span className="eyebrow mono">NASA EPIC · DSCOVR</span>
              <strong>Full-disc Earth</strong>
              <span className={`mono ${epic ? 'status-ok' : 'dim'}`}>{epic ? 'OBSERVATION LOADED' : 'NOT AVAILABLE'}</span>
            </div>
          </button>
        </div>
      </div>

      <div className="earth-data-note mono">
        <span><Icon name="layers" size={12} /> DAY / NIGHT / CLOUD LAYERS</span>
        <span>TEXTURES: SOLAR SYSTEM SCOPE (CC BY 4.0) · NASA-DERIVED</span>
        <span>EPIC IMAGE: NASA / DSCOVR</span>
      </div>
    </div>
  )
}
