import { useEffect, useRef, useState } from 'react'
import { SPACECRAFT } from '../data/missions'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Icon } from '../components/Icon'
import { ModelViewer } from '../scenes/ModelViewer'
type RenderQuality = 'high' | 'balanced' | 'low'

type Lighting = 'studio' | 'warm' | 'cold'

export function SpacecraftSection({ quality, initialModelId }: { quality: RenderQuality; initialModelId?: string }) {
  const [selected, setSelected] = useState(
    () => SPACECRAFT.find((model) => model.id === initialModelId) ?? SPACECRAFT[0],
  )
  const [wireframe, setWireframe] = useState(false)
  const [lighting, setLighting] = useState<Lighting>('studio')
  const [autoRotate, setAutoRotate] = useState(true)
  const [resetToken, setResetToken] = useState(0)
  const viewerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!initialModelId) return
    const next = SPACECRAFT.find((model) => model.id === initialModelId)
    if (next) {
      setSelected(next)
      setResetToken((token) => token + 1)
    }
  }, [initialModelId])

  const openFullscreen = () => {
    const node = viewerRef.current
    if (!node) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void node.requestFullscreen()
  }

  return (
    <div className="section-page spacecraft-page">
      <div className="page-header">
        <div>
          <span className="eyebrow mono">07 / HANGAR · NASA 3D RESOURCES</span>
          <h1>Spacecraft</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-live">OFFICIAL NASA GEOMETRY</span>
          <span className="mono">3 MODELS · REAL-TIME WEBGL</span>
        </div>
      </div>

      <div className="spacecraft-layout">
        <div className="spacecraft-viewer-wrap" ref={viewerRef}>
          <div className="viewer-head mono">
            <span><Icon name="crosshair" size={13} /> MODEL / {selected.name.toUpperCase()}</span>
            <span>GLB · NASA 3D RESOURCES</span>
          </div>
          <div className="viewer-toolbar">
            <button className={`toolbar-button ${wireframe ? 'is-active' : ''}`} onClick={() => setWireframe(!wireframe)}>
              <Icon name="layers" size={14} /> Wireframe
            </button>
            <button className={`toolbar-button ${autoRotate ? 'is-active' : ''}`} onClick={() => setAutoRotate(!autoRotate)}>
              <Icon name={autoRotate ? 'pause' : 'play'} size={14} /> Auto rotate
            </button>
            <div className="segmented compact">
              {(['studio', 'warm', 'cold'] as Lighting[]).map((item) => (
                <button key={item} className={lighting === item ? 'is-active' : ''} onClick={() => setLighting(item)}>
                  {item}
                </button>
              ))}
            </div>
            <button className="icon-button" onClick={() => setResetToken((token) => token + 1)} title="Reset model view">
              <Icon name="reset" size={15} />
            </button>
            <button className="icon-button" onClick={openFullscreen} title="Fullscreen">
              <Icon name="expand" size={15} />
            </button>
          </div>
          <ErrorBoundary
            fallback={
              <div className="model-error">
                <span className="mono">MODEL LOAD FAILED</span>
                <p>The NASA GLB could not be loaded. Check the local model file and reload.</p>
              </div>
            }
          >
            <ModelViewer
              model={selected}
              wireframe={wireframe}
              lighting={lighting}
              autoRotate={autoRotate}
              quality={quality}
              resetToken={resetToken}
            />
          </ErrorBoundary>
          <div className="viewer-foot mono">
            <span>NASA / OFFICIAL PUBLIC MODEL</span>
            <span>ORBIT CONTROLS / PAN ENABLED</span>
          </div>
        </div>

        <aside className="spacecraft-detail panel">
          <div className="panel-title-row">
            <span className="mono">SPACECRAFT DOSSIER</span>
            <span className="mono dim">0{SPACECRAFT.findIndex((item) => item.id === selected.id) + 1} / 03</span>
          </div>
          <span className="eyebrow mono">{selected.type}</span>
          <h2>{selected.name}</h2>
          <p className="spacecraft-mission mono">{selected.mission}</p>
          <p className="spacecraft-description">{selected.description}</p>
          <div className="spacecraft-stat-grid">
            {selected.stats.map((stat) => (
              <div key={stat.label}>
                <span className="mono">{stat.label}</span>
                <strong className="mono">{stat.value}</strong>
              </div>
            ))}
          </div>
          <div className="spacecraft-launch">
            <span className="eyebrow mono">LAUNCH</span>
            <strong className="mono">{selected.launched}</strong>
          </div>
          <div className="spacecraft-credit">
            <span className="eyebrow mono">MODEL CREDIT</span>
            <p>{selected.credit}</p>
          </div>
          <a className="btn btn-outline full" href={selected.source} target="_blank" rel="noreferrer">
            NASA 3D source <Icon name="external" size={13} />
          </a>
          <p className="source-note">
            This viewer renders an official downloadable NASA model. Geometry is not a
            real-time spacecraft position or operational telemetry.
          </p>
        </aside>
      </div>

      <div className="spacecraft-dock">
        <span className="mono spacecraft-dock-label">MODEL LIBRARY</span>
        {SPACECRAFT.map((model, index) => (
          <button
            key={model.id}
            className={`model-card ${selected.id === model.id ? 'is-active' : ''}`}
            onClick={() => {
              setSelected(model)
              setResetToken((token) => token + 1)
            }}
          >
            <span className="model-card-index mono">0{index + 1}</span>
            <span className="model-card-icon"><Icon name="spacecraft" size={28} /></span>
            <span className="model-card-copy">
              <strong>{model.name}</strong>
              <span className="mono">{model.type}</span>
            </span>
            <span className="model-card-status mono">{selected.id === model.id ? 'LOADED' : 'OPEN'}</span>
          </button>
        ))}
        <a className="model-source-card" href="https://science.nasa.gov/3d-resources/" target="_blank" rel="noreferrer">
          <span className="mono">MORE MODELS</span>
          <strong>NASA 3D Resources</strong>
          <Icon name="external" size={14} />
        </a>
      </div>
    </div>
  )
}
