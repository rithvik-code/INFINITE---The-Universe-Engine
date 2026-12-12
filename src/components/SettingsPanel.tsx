import type { Quality, UiMode } from '../types'
import { Icon } from './Icon'

const MODES: { id: UiMode; name: string; desc: string }[] = [
  { id: 'cinematic', name: 'Cinematic', desc: 'Full visual immersion' },
  { id: 'scientific', name: 'Scientific', desc: 'More labels and data' },
  { id: 'performance', name: 'Performance', desc: 'Reduced effects' },
]

export function SettingsPanel({
  open,
  onClose,
  mode,
  onMode,
  quality,
  onQuality,
  reducedMotion,
  onReducedMotion,
  autoRotate,
  onAutoRotate,
  soundOn,
  onSound,
  onReset,
}: {
  open: boolean
  onClose: () => void
  mode: UiMode
  onMode: (mode: UiMode) => void
  quality: Quality
  onQuality: (quality: Quality) => void
  reducedMotion: boolean
  onReducedMotion: (value: boolean) => void
  autoRotate: boolean
  onAutoRotate: (value: boolean) => void
  soundOn: boolean
  onSound: (value: boolean) => void
  onReset: () => void
}) {
  if (!open) return null
  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="settings-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <span className="eyebrow mono">SYSTEM CONFIGURATION</span>
            <h2>Settings</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close settings">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="drawer-scroll">
          <section className="settings-section">
            <div className="settings-title">
              <span className="mono">INTERFACE MODE</span>
              <span className="mono dim">01</span>
            </div>
            <div className="mode-cards">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  className={`mode-card ${mode === item.id ? 'is-active' : ''}`}
                  onClick={() => onMode(item.id)}
                >
                  <span className="mode-dot" />
                  <strong>{item.name}</strong>
                  <span>{item.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-title">
              <span className="mono">RENDERING</span>
              <span className="mono dim">02</span>
            </div>
            <label className="select-row">
              <span>
                <strong>Graphics quality</strong>
                <small>Adaptive DPR is always active.</small>
              </span>
              <select value={quality} onChange={(event) => onQuality(event.target.value as Quality)}>
                <option value="auto">Auto detect</option>
                <option value="high">High</option>
                <option value="balanced">Balanced</option>
                <option value="low">Low power</option>
              </select>
            </label>
            <label className="switch-row">
              <span>
                <strong>Reduce motion</strong>
                <small>Stops idle rotation and animated transitions.</small>
              </span>
              <button
                className={`switch ${reducedMotion ? 'is-on' : ''}`}
                onClick={() => onReducedMotion(!reducedMotion)}
                role="switch"
                aria-checked={reducedMotion}
              >
                <i />
              </button>
            </label>
            <label className="switch-row">
              <span>
                <strong>Ambient camera drift</strong>
                <small>Slow camera orbit in overview scenes.</small>
              </span>
              <button
                className={`switch ${autoRotate ? 'is-on' : ''}`}
                onClick={() => onAutoRotate(!autoRotate)}
                role="switch"
                aria-checked={autoRotate}
              >
                <i />
              </button>
            </label>
          </section>

          <section className="settings-section">
            <div className="settings-title">
              <span className="mono">AUDIO</span>
              <span className="mono dim">03</span>
            </div>
            <label className="switch-row">
              <span>
                <strong>Ambient space audio</strong>
                <small>Synthesised low-frequency ambience. Off by default.</small>
              </span>
              <button
                className={`switch ${soundOn ? 'is-on' : ''}`}
                onClick={() => onSound(!soundOn)}
                role="switch"
                aria-checked={soundOn}
              >
                <i />
              </button>
            </label>
          </section>

          <section className="settings-section">
            <div className="settings-title">
              <span className="mono">KEYBOARD</span>
              <span className="mono dim">04</span>
            </div>
            <div className="shortcut-list">
              <div><span>Open search</span><span><kbd>/</kbd> or <kbd>Ctrl</kbd><kbd>K</kbd></span></div>
              <div><span>Navigate sections</span><span><kbd>1</kbd> – <kbd>9</kbd></span></div>
              <div><span>Reset camera</span><span><kbd>R</kbd></span></div>
              <div><span>Close overlay</span><span><kbd>Esc</kbd></span></div>
            </div>
          </section>

          <section className="settings-section data-sources">
            <div className="settings-title">
              <span className="mono">DATA & SOURCES</span>
              <span className="mono dim">05</span>
            </div>
            <p>
              INFINITE is an independent educational interface. It is not an official NASA
              product and does not imply NASA endorsement.
            </p>
            <div className="source-links">
              <a href="https://science.nasa.gov/" target="_blank" rel="noreferrer">NASA Science <Icon name="external" size={12} /></a>
              <a href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noreferrer">Exoplanet Archive <Icon name="external" size={12} /></a>
              <a href="https://images.nasa.gov/" target="_blank" rel="noreferrer">NASA Images <Icon name="external" size={12} /></a>
              <a href="https://science.nasa.gov/3d-resources/" target="_blank" rel="noreferrer">NASA 3D Resources <Icon name="external" size={12} /></a>
              <a href="https://epic.gsfc.nasa.gov/" target="_blank" rel="noreferrer">NASA EPIC <Icon name="external" size={12} /></a>
              <a href="https://ssd.jpl.nasa.gov/" target="_blank" rel="noreferrer">JPL SSD <Icon name="external" size={12} /></a>
            </div>
            <p className="fine-print">
              Planetary textures: Solar System Scope (CC BY 4.0), derived from NASA imagery.
              NASA 3D models: NASA 3D Resources. Exoplanet values: NASA Exoplanet Archive
              PSCompPars. Individual image credits appear in the lightbox.
            </p>
          </section>
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={onReset}>
            <Icon name="reset" size={14} /> Reset preferences
          </button>
          <span className="mono">INFINITE / v1.0</span>
        </div>
      </aside>
    </div>
  )
}
