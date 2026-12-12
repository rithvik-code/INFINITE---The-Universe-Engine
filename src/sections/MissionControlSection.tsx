import { useEffect, useMemo, useState } from 'react'
import { MISSIONS } from '../data/missions'
import type { Mission } from '../types'
import { Icon } from '../components/Icon'

const STATUS_FILTERS = ['All missions', 'Active', 'Completed', 'Planned'] as const

export function MissionControlSection({ initialMissionId }: { initialMissionId?: string }) {
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('All missions')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Mission>(
    () => MISSIONS.find((mission) => mission.id === initialMissionId) ?? MISSIONS[0],
  )

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return MISSIONS.filter((mission) => {
      if (filter !== 'All missions' && mission.status !== filter) return false
      if (term && !mission.name.toLowerCase().includes(term) && !mission.destination.toLowerCase().includes(term)) return false
      return true
    })
  }, [filter, query])

  useEffect(() => {
    if (initialMissionId) {
      const next = MISSIONS.find((mission) => mission.id === initialMissionId)
      if (next) setSelected(next)
    }
  }, [initialMissionId])

  useEffect(() => {
    if (!filtered.some((mission) => mission.id === selected.id)) {
      setSelected(filtered[0] ?? MISSIONS[0])
    }
  }, [filtered, selected.id])

  const counts = {
    active: MISSIONS.filter((mission) => mission.status === 'Active').length,
    completed: MISSIONS.filter((mission) => mission.status === 'Completed').length,
    planned: MISSIONS.filter((mission) => mission.status === 'Planned').length,
  }

  return (
    <div className="section-page mission-page">
      <div className="page-header">
        <div>
          <span className="eyebrow mono">10 / OPERATIONS · MISSION DIRECTORY</span>
          <h1>Mission Control</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-warm">REFERENCE STATUS</span>
          <span className="mono">SNAPSHOT / DEC 2026</span>
        </div>
      </div>

      <div className="mission-kpis">
        <div className="mission-kpi panel"><span className="mono">ACTIVE / REFERENCE</span><strong className="mono">{String(counts.active).padStart(2, '0')}</strong><i className="kpi-line" /></div>
        <div className="mission-kpi panel"><span className="mono">COMPLETED</span><strong className="mono">{String(counts.completed).padStart(2, '0')}</strong><i className="kpi-line" /></div>
        <div className="mission-kpi panel"><span className="mono">PLANNED</span><strong className="mono">{String(counts.planned).padStart(2, '0')}</strong><i className="kpi-line" /></div>
        <div className="mission-kpi wide panel">
          <span className="mono">OPERATIONAL NOTE</span>
          <p>This directory is a reference snapshot. Mission status can change. Follow NASA mission pages for current status.</p>
        </div>
      </div>

      <div className="mission-layout">
        <aside className="mission-directory panel">
          <div className="mission-directory-head">
            <span className="mono">MISSION DIRECTORY</span>
            <span className="mono dim">{filtered.length} ENTRIES</span>
          </div>
          <div className="input-with-icon">
            <Icon name="search" size={14} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search missions" />
          </div>
          <div className="mission-filters">
            {STATUS_FILTERS.map((item) => (
              <button key={item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>
                {item === 'All missions' ? 'All' : item}
              </button>
            ))}
          </div>
          <div className="mission-list">
            {filtered.map((mission) => (
              <button
                key={mission.id}
                className={`mission-list-item ${selected.id === mission.id ? 'is-active' : ''}`}
                onClick={() => setSelected(mission)}
              >
                <span className="mission-list-image" style={{ backgroundImage: `url(${mission.image})` }} />
                <span className="mission-list-copy">
                  <strong>{mission.name}</strong>
                  <span className="mono">{mission.destination}</span>
                </span>
                <span className={`mission-status status-${mission.status.toLowerCase()}`}>{mission.status}</span>
              </button>
            ))}
            {filtered.length === 0 && <div className="result-empty"><span className="mono">NO MISSIONS MATCH</span></div>}
          </div>
        </aside>

        <main className="mission-detail">
          <div className="mission-hero" style={{ backgroundImage: `url(${selected.image})` }}>
            <div className="mission-hero-shade" />
            <div className="mission-hero-copy">
              <div className="mission-hero-meta mono">
                <span className={`mission-status status-${selected.status.toLowerCase()}`}>{selected.status.toUpperCase()}</span>
                <span>{selected.agency}</span>
              </div>
              <h2>{selected.name}</h2>
              <p>{selected.destination} · launched {selected.launch}</p>
            </div>
            <div className="mission-hero-code mono">MISSION / {selected.id.toUpperCase()}</div>
          </div>
          <div className="mission-detail-body">
            <div className="mission-overview panel">
              <div className="panel-title-row">
                <span className="mono">MISSION OVERVIEW</span>
                <a className="text-link mono" href={selected.source} target="_blank" rel="noreferrer">
                  NASA MISSION PAGE <Icon name="external" size={12} />
                </a>
              </div>
              <p className="mission-description">{selected.description}</p>
              <div className="mission-facts">
                <div><span className="mono">AGENCY</span><strong>{selected.agency}</strong></div>
                <div><span className="mono">DESTINATION</span><strong>{selected.destination}</strong></div>
                <div><span className="mono">LAUNCH</span><strong className="mono">{selected.launch}</strong></div>
                <div><span className="mono">STATUS</span><strong>{selected.status} · reference</strong></div>
              </div>
              <div className="mission-objectives">
                <span className="eyebrow mono">SCIENTIFIC OBJECTIVES</span>
                <ol>
                  {selected.objectives.map((objective, index) => (
                    <li key={objective}><span className="mono">{String(index + 1).padStart(2, '0')}</span>{objective}</li>
                  ))}
                </ol>
              </div>
              <div className="mission-credit mono">IMAGE / {selected.imageCredit}</div>
            </div>
            <aside className="mission-timeline-panel panel">
              <div className="panel-title-row">
                <span className="mono">MISSION TIMELINE</span>
                <Icon name="mission-control" size={15} />
              </div>
              <div className="vertical-timeline detailed">
                {selected.timeline.map((event, index) => (
                  <div key={`${event.date}-${event.event}`} className={index === selected.timeline.length - 1 ? 'is-current' : ''}>
                    <span className="mono">{event.date}</span>
                    <p>{event.event}</p>
                  </div>
                ))}
              </div>
              <p className="source-note">
                Timeline events are historical references from NASA mission material.
                Status labels are not live telemetry.
              </p>
            </aside>
          </div>
        </main>
      </div>

      <div className="mission-foot mono">
        <span><Icon name="info" size={12} /> HISTORICAL, ACTIVE AND PLANNED STATUSES ARE DISTINGUISHED</span>
        <span>SOURCE / NASA SCIENCE MISSION DIRECTORATE</span>
      </div>
    </div>
  )
}
