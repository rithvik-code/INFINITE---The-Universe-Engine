import { useState } from 'react'
import type { MarsPhoto } from '../types'
import { MISSIONS } from '../data/missions'
import { Icon } from '../components/Icon'
import { Lightbox } from '../components/Lightbox'

const ROVER_INFO = {
  Curiosity: {
    missionId: 'curiosity',
    status: 'Active',
    location: 'Gale Crater',
    landing: '6 Aug 2012',
    sol: 'Reference surface mission',
    coords: '5.4°S, 137.8°E',
    siteX: 34,
    siteY: 62,
  },
  Perseverance: {
    missionId: 'perseverance',
    status: 'Active',
    location: 'Jezero Crater',
    landing: '18 Feb 2021',
    sol: 'Reference surface mission',
    coords: '18.4°N, 77.5°E',
    siteX: 61,
    siteY: 39,
  },
} as const

type RoverName = keyof typeof ROVER_INFO

export function MarsSection({ photos }: { photos: MarsPhoto[] }) {
  const [rover, setRover] = useState<RoverName>('Curiosity')
  const [lightbox, setLightbox] = useState<MarsPhoto | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const info = ROVER_INFO[rover]
  const mission = MISSIONS.find((item) => item.id === info.missionId) ?? MISSIONS[3]
  const roverPhotos = photos.filter((photo) => photo.rover === rover)

  return (
    <div className="section-page mars-page">
      <div className="page-header mars-page-header">
        <div>
          <span className="eyebrow mono">06 / MARS · SURFACE OPERATIONS</span>
          <h1>Mars</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-warm">ROVER ARCHIVE</span>
          <span className="mono">IMAGES ARE NOT LIVE</span>
        </div>
      </div>

      <aside className="mars-rover-panel panel">
        <div className="panel-title-row">
          <span className="mono">ROVER OPERATIONS</span>
          <span className="status-pill is-live">{info.status.toUpperCase()}</span>
        </div>
        <div className="rover-tabs">
          {(Object.keys(ROVER_INFO) as RoverName[]).map((name) => (
            <button key={name} className={rover === name ? 'is-active' : ''} onClick={() => setRover(name)}>
              <span className="rover-dot" />
              {name}
            </button>
          ))}
        </div>
        <div className="rover-summary">
          <div><span className="mono">LANDING SITE</span><strong>{info.location}</strong></div>
          <div><span className="mono">LANDED</span><strong className="mono">{info.landing}</strong></div>
          <div><span className="mono">COORDINATES</span><strong className="mono">{info.coords}</strong></div>
          <div><span className="mono">STATUS</span><strong className="mono">{info.status} · REFERENCE</strong></div>
        </div>
        <div className="rover-objectives">
          <span className="eyebrow mono">SCIENCE OBJECTIVES</span>
          <ul>
            {mission.objectives.slice(0, 3).map((objective) => <li key={objective}>{objective}</li>)}
          </ul>
        </div>
        <button className="btn btn-primary full" onClick={() => setArchiveOpen(true)}>
          Open image archive <Icon name="arrow" size={14} />
        </button>
      </aside>

      <div className="mars-map panel">
        <div className="panel-title-row">
          <span className="mono">LANDING SITES</span>
          <span className="mono dim">SCHEMATIC / NOT FOR NAVIGATION</span>
        </div>
        <div className="mars-map-image">
          <span
            className={`mars-marker ${rover === 'Curiosity' ? 'is-active' : ''}`}
            style={{ left: `${ROVER_INFO.Curiosity.siteX}%`, top: `${ROVER_INFO.Curiosity.siteY}%` }}
            onClick={() => setRover('Curiosity')}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => event.key === 'Enter' && setRover('Curiosity')}
          >
            <i /> Gale
          </span>
          <span
            className={`mars-marker ${rover === 'Perseverance' ? 'is-active' : ''}`}
            style={{ left: `${ROVER_INFO.Perseverance.siteX}%`, top: `${ROVER_INFO.Perseverance.siteY}%` }}
            onClick={() => setRover('Perseverance')}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => event.key === 'Enter' && setRover('Perseverance')}
          >
            <i /> Jezero
          </span>
          <span className="map-grid" />
        </div>
        <div className="map-legend mono">
          <span><i className="legend-dot active" /> SELECTED SITE</span>
          <span>MARS ORBITER MOSAIC / REFERENCE</span>
        </div>
      </div>

      <div className="mars-gallery panel">
        <div className="panel-title-row">
          <span className="mono">{rover.toUpperCase()} · RECENT ARCHIVE IMAGES</span>
          <button className="text-button" onClick={() => setArchiveOpen(true)}>View all</button>
        </div>
        <div className="mars-gallery-grid">
          {roverPhotos.slice(0, 4).map((photo) => (
            <button key={photo.id} className="mars-photo" onClick={() => setLightbox(photo)}>
              <img src={`/${photo.image}`} alt={photo.title} loading="lazy" />
              <span className="mars-photo-overlay" />
              <span className="mars-photo-meta">
                <strong>{photo.title}</strong>
                <span className="mono">{photo.date} · {photo.center}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mars-footer mono">
        <span><Icon name="info" size={12} /> ROVER IMAGERY IS ARCHIVAL · NOT REAL-TIME</span>
        <span>SOURCE / NASA IMAGE LIBRARY · JPL-CALTECH</span>
        <span>TERRAIN / MARS GLOBAL SURVEYOR MOSAIC</span>
      </div>

      {archiveOpen && (
        <div className="modal-backdrop" onMouseDown={() => setArchiveOpen(false)}>
          <section className="mars-archive-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow mono">MARS / {rover.toUpperCase()}</span>
                <h2>Surface archive</h2>
                <p>{info.location} · landed {info.landing}. Images are archival, not a live feed.</p>
              </div>
              <button className="icon-button" onClick={() => setArchiveOpen(false)} aria-label="Close archive">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="mars-archive-body">
              <div className="mars-archive-gallery">
                {roverPhotos.map((photo) => (
                  <button key={photo.id} onClick={() => setLightbox(photo)}>
                    <img src={`/${photo.image}`} alt={photo.title} loading="lazy" />
                    <span className="mono">{photo.date}</span>
                  </button>
                ))}
              </div>
              <aside className="mars-timeline">
                <span className="eyebrow mono">MISSION TIMELINE</span>
                <h3>{mission.name}</h3>
                <p>{mission.description}</p>
                <div className="vertical-timeline">
                  {mission.timeline.map((item) => (
                    <div key={`${item.date}-${item.event}`}>
                      <span className="mono">{item.date}</span>
                      <p>{item.event}</p>
                    </div>
                  ))}
                </div>
                <a className="text-link mono" href={mission.source} target="_blank" rel="noreferrer">
                  NASA MISSION PAGE <Icon name="external" size={12} />
                </a>
              </aside>
            </div>
          </section>
        </div>
      )}

      <Lightbox
        item={lightbox}
        kind="mars"
        onClose={() => setLightbox(null)}
        onNext={() => {
          if (!lightbox) return
          const index = roverPhotos.findIndex((photo) => photo.id === lightbox.id)
          setLightbox(roverPhotos[(index + 1) % roverPhotos.length])
        }}
        onPrev={() => {
          if (!lightbox) return
          const index = roverPhotos.findIndex((photo) => photo.id === lightbox.id)
          setLightbox(roverPhotos[(index - 1 + roverPhotos.length) % roverPhotos.length])
        }}
      />
    </div>
  )
}
