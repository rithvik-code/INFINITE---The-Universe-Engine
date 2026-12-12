import { useMemo, useState } from 'react'
import type { Exoplanet } from '../types'
import {
  ARCHIVE_SNAPSHOT_DATE,
  ARCHIVE_SOURCE,
  distanceLightYears,
  exoplanetColor,
  formatValue,
  queryExoplanetArchive,
} from '../lib/api'
import { Icon } from '../components/Icon'

function habitability(planet: Exoplanet): number | null {
  if (planet.equilibriumTempK === null || planet.radiusEarth === null) return null
  const tempScore = Math.max(0, 1 - Math.abs(planet.equilibriumTempK - 288) / 260)
  const radiusScore = planet.radiusEarth <= 1.8 ? 1 : Math.max(0, 1 - (planet.radiusEarth - 1.8) / 5)
  return Math.round(Math.min(0.94, tempScore * 0.62 + radiusScore * 0.38) * 100)
}

function MiniScatter({
  planets,
  selected,
  onSelect,
}: {
  planets: Exoplanet[]
  selected: Exoplanet | null
  onSelect: (planet: Exoplanet) => void
}) {
  const points = planets.filter((p) => p.orbitalPeriodDays && p.radiusEarth).slice(0, 90)
  const width = 480
  const height = 205
  const pad = { left: 44, right: 18, top: 22, bottom: 30 }
  const maxPeriod = Math.max(10, ...points.map((p) => p.orbitalPeriodDays ?? 1))
  const x = (value: number) =>
    pad.left + (Math.log10(value + 0.1) / Math.log10(maxPeriod + 0.1)) * (width - pad.left - pad.right)
  const y = (value: number) =>
    height - pad.bottom - (Math.log10(value + 0.1) / Math.log10(25)) * (height - pad.top - pad.bottom)

  return (
    <div className="exo-chart">
      <div className="chart-head">
        <div>
          <span className="mono">RADIUS / ORBITAL PERIOD</span>
          <p>Each point is a confirmed planet in the current result set.</p>
        </div>
        <span className="mono dim">LOG SCALE</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Scatter plot of exoplanet radius against orbital period">
        {[1, 2, 4, 8, 16, 32].map((tick) => (
          <g key={`x-${tick}`}>
            <line x1={x(tick)} y1={pad.top} x2={x(tick)} y2={height - pad.bottom} stroke="#1a3345" strokeWidth=".6" />
            <text x={x(tick)} y={height - 10} fill="#5e7b8d" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">{tick}d</text>
          </g>
        ))}
        {[0.5, 1, 2, 4, 8, 16].map((tick) => (
          <g key={`y-${tick}`}>
            <line x1={pad.left} y1={y(tick)} x2={width - pad.right} y2={y(tick)} stroke="#1a3345" strokeWidth=".6" />
            <text x={pad.left - 8} y={y(tick) + 2.5} fill="#5e7b8d" fontSize="8" textAnchor="end" fontFamily="JetBrains Mono">{tick}</text>
          </g>
        ))}
        <text x={pad.left} y={13} fill="#6b8798" fontSize="8" fontFamily="JetBrains Mono">RADIUS (R⊕)</text>
        {points.map((planet) => {
          const isSelected = selected?.name === planet.name
          const radius = planet.radiusEarth ?? 1
          return (
            <circle
              key={planet.name}
              cx={x(planet.orbitalPeriodDays ?? 1)}
              cy={y(radius)}
              r={isSelected ? 4.5 : radius > 8 ? 3 : 2.15}
              fill={exoplanetColor(planet.equilibriumTempK, planet.radiusEarth)}
              fillOpacity={isSelected ? 1 : 0.62}
              className="exo-point"
              onClick={() => onSelect(planet)}
            >
              <title>{`${planet.name} · ${radius.toFixed(2)} R⊕ · ${planet.orbitalPeriodDays?.toFixed(2)} d`}</title>
            </circle>
          )
        })}
      </svg>
    </div>
  )
}

function CompareExoplanets({
  planets,
  selected,
  onClose,
}: {
  planets: Exoplanet[]
  selected: Exoplanet | null
  onClose: () => void
}) {
  const [names, setNames] = useState<string[]>(selected ? [selected.name] : [])
  const candidates = planets.slice(0, 40)
  const chosen = candidates.filter((planet) => names.includes(planet.name)).slice(0, 3)
  const rows: { label: string; value: (p: Exoplanet) => string }[] = [
    { label: 'Host star', value: (p) => p.host },
    { label: 'Radius', value: (p) => formatValue(p.radiusEarth, 'R⊕') },
    { label: 'Mass', value: (p) => formatValue(p.massEarth, 'M⊕') },
    { label: 'Orbital period', value: (p) => formatValue(p.orbitalPeriodDays, 'days') },
    { label: 'Equilibrium temp.', value: (p) => formatValue(p.equilibriumTempK, 'K', 0) },
    { label: 'Discovery year', value: (p) => formatValue(p.discoveryYear, '', 0) },
    { label: 'Discovery method', value: (p) => p.discoveryMethod },
    { label: 'Distance', value: (p) => {
        const ly = distanceLightYears(p.distanceParsecs)
        return ly === null ? 'Not available' : `${formatValue(ly, 'ly', 1)}`
      } },
  ]
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="exo-compare-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow mono">NASA EXOPLANET ARCHIVE / COMPARE</span>
            <h2>Worlds beyond the Sun</h2>
            <p>Select up to three planets from the current results.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close comparison">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="exo-compare-pickers">
          {candidates.map((planet) => (
            <button
              key={planet.name}
              className={names.includes(planet.name) ? 'is-active' : ''}
              onClick={() =>
                setNames((current) => {
                  if (current.includes(planet.name)) return current.filter((name) => name !== planet.name)
                  if (current.length >= 3) return [...current.slice(1), planet.name]
                  return [...current, planet.name]
                })
              }
            >
              <span style={{ background: exoplanetColor(planet.equilibriumTempK, planet.radiusEarth) }} />
              {planet.name}
            </button>
          ))}
        </div>
        {chosen.length === 0 ? (
          <div className="compare-empty mono">SELECT AT LEAST ONE PLANET</div>
        ) : (
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>PARAMETER</th>
                  {chosen.map((planet) => (
                    <th key={planet.name}>
                      <span className="exo-compare-dot" style={{ background: exoplanetColor(planet.equilibriumTempK, planet.radiusEarth) }} />
                      <strong>{planet.name}</strong>
                      <small className="mono">{planet.host}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    {chosen.map((planet) => <td key={planet.name} className="mono">{row.value(planet)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="modal-foot mono">
          <span>SOURCE / NASA EXOPLANET ARCHIVE PSCOMPPARS</span>
          <span>UNKNOWN VALUES ARE NOT INVENTED</span>
        </div>
      </section>
    </div>
  )
}

export function ExoplanetsSection({
  planets,
  onPlanets,
  selected,
  onSelect,
}: {
  planets: Exoplanet[]
  onPlanets: (planets: Exoplanet[]) => void
  selected: Exoplanet | null
  onSelect: (planet: Exoplanet) => void
}) {
  const [query, setQuery] = useState('')
  const [radiusMax, setRadiusMax] = useState(22)
  const [periodMax, setPeriodMax] = useState(1000)
  const [yearMin, setYearMin] = useState(1995)
  const [method, setMethod] = useState('All methods')
  const [sort, setSort] = useState('Newest')
  const [syncing, setSyncing] = useState(false)
  const [syncNote, setSyncNote] = useState<string | null>(null)
  const [source, setSource] = useState<'snapshot' | 'live'>('snapshot')
  const [compareOpen, setCompareOpen] = useState(false)
  const [visible, setVisible] = useState(14)

  const methods = useMemo(
    () => ['All methods', ...Array.from(new Set(planets.map((planet) => planet.discoveryMethod))).sort()],
    [planets],
  )

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    const result = planets.filter((planet) => {
      if (term && !planet.name.toLowerCase().includes(term) && !planet.host.toLowerCase().includes(term)) return false
      if (planet.radiusEarth !== null && planet.radiusEarth > radiusMax) return false
      if (planet.orbitalPeriodDays !== null && planet.orbitalPeriodDays > periodMax) return false
      if (planet.discoveryYear !== null && planet.discoveryYear < yearMin) return false
      if (method !== 'All methods' && planet.discoveryMethod !== method) return false
      return true
    })
    return result.sort((a, b) => {
      if (sort === 'Smallest radius') return (a.radiusEarth ?? Infinity) - (b.radiusEarth ?? Infinity)
      if (sort === 'Shortest orbit') return (a.orbitalPeriodDays ?? Infinity) - (b.orbitalPeriodDays ?? Infinity)
      if (sort === 'Nearest') return (a.distanceParsecs ?? Infinity) - (b.distanceParsecs ?? Infinity)
      return (b.discoveryYear ?? 0) - (a.discoveryYear ?? 0)
    })
  }, [planets, query, radiusMax, periodMax, yearMin, method, sort])

  const sync = async () => {
    setSyncing(true)
    setSyncNote(null)
    try {
      const live = await queryExoplanetArchive(query)
      if (live.length === 0) throw new Error('No live rows returned')
      const merged = [...live, ...planets.filter((p) => !live.some((l) => l.name === p.name))]
      onPlanets(merged)
      setSource('live')
      setSyncNote(`NASA TAP returned ${live.length} confirmed planets for this query.`)
      if (!selected && live[0]) onSelect(live[0])
    } catch {
      setSyncNote('Live archive query unavailable. The local NASA archive snapshot is still active.')
    } finally {
      setSyncing(false)
    }
  }

  const score = selected ? habitability(selected) : null
  const ly = selected ? distanceLightYears(selected.distanceParsecs) : null

  return (
    <div className="section-page exo-page">
      <div className="page-header exo-page-header">
        <div>
          <span className="eyebrow mono">04 / NASA EXOPLANET ARCHIVE · PSCOMPPARS</span>
          <h1>Exoplanets</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-live">{source === 'live' ? 'LIVE QUERY ACTIVE' : 'LOCAL ARCHIVE'}</span>
          <span className="mono">RETRIEVED {ARCHIVE_SNAPSHOT_DATE}</span>
        </div>
      </div>

      <div className="exo-layout">
        <aside className="exo-left">
          <div className="panel exo-filter-panel">
            <div className="panel-title-row">
              <span className="mono">SEARCH & FILTER</span>
              <button className="text-button" onClick={() => { setQuery(''); setRadiusMax(22); setPeriodMax(1000); setYearMin(1995); setMethod('All methods') }}>
                Reset
              </button>
            </div>
            <label className="field-label">
              <span>Planet or host star</span>
              <div className="input-with-icon">
                <Icon name="search" size={15} />
                <input value={query} onChange={(event) => { setQuery(event.target.value); setVisible(14) }} placeholder="e.g. TRAPPIST-1, TOI-…" />
              </div>
            </label>
            <div className="filter-row">
              <label className="field-label">
                <span>Max radius <em className="mono">{radiusMax} R⊕</em></span>
                <input type="range" min="0.5" max="22" step="0.5" value={radiusMax} onChange={(event) => setRadiusMax(Number(event.target.value))} />
              </label>
              <label className="field-label">
                <span>Max period <em className="mono">{periodMax} d</em></span>
                <input type="range" min="1" max="1000" step="10" value={periodMax} onChange={(event) => setPeriodMax(Number(event.target.value))} />
              </label>
            </div>
            <label className="field-label">
              <span>Discovered since <em className="mono">{yearMin}</em></span>
              <input type="range" min="1995" max="2026" step="1" value={yearMin} onChange={(event) => setYearMin(Number(event.target.value))} />
            </label>
            <div className="filter-row two">
              <label className="field-label">
                <span>Method</span>
                <select value={method} onChange={(event) => setMethod(event.target.value)}>
                  {methods.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="field-label">
                <span>Sort</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option>Newest</option>
                  <option>Nearest</option>
                  <option>Smallest radius</option>
                  <option>Shortest orbit</option>
                </select>
              </label>
            </div>
            <div className="archive-sync">
              <button className="btn btn-outline full" onClick={sync} disabled={syncing}>
                {syncing ? 'QUERYING NASA TAP…' : 'SYNC WITH NASA ARCHIVE'}
                <Icon name="external" size={14} />
              </button>
              <span className="source-note">
                {syncNote ?? `Local snapshot: ${planets.length} rows retrieved ${ARCHIVE_SNAPSHOT_DATE}. Live sync uses the NASA TAP service through a local proxy.`}
              </span>
            </div>
          </div>

          <div className="panel exo-results-panel">
            <div className="panel-title-row">
              <span className="mono">{filtered.length} WORLDS</span>
              <span className="mono dim">SHOWING {Math.min(visible, filtered.length)}</span>
            </div>
            <div className="exo-results">
              {filtered.slice(0, visible).map((planet) => (
                <button
                  key={planet.name}
                  className={`exo-result ${selected?.name === planet.name ? 'is-active' : ''}`}
                  onClick={() => onSelect(planet)}
                >
                  <span className="exo-result-dot" style={{ background: exoplanetColor(planet.equilibriumTempK, planet.radiusEarth) }} />
                  <span className="exo-result-copy">
                    <strong>{planet.name}</strong>
                    <span className="mono">{planet.host} · {formatValue(planet.radiusEarth, 'R⊕')}</span>
                  </span>
                  <span className="exo-result-temp mono">
                    {planet.equilibriumTempK ? `${Math.round(planet.equilibriumTempK)} K` : '—'}
                  </span>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="result-empty">
                  <span className="mono">NO WORLDS IN FILTER</span>
                  <p>Widen the filters or clear the search.</p>
                </div>
              )}
            </div>
            {visible < filtered.length && (
              <button className="text-button show-more" onClick={() => setVisible((count) => count + 18)}>
                Load more worlds
              </button>
            )}
          </div>
        </aside>

        <div className="exo-center">
          <div className="exo-float-label">
            <span className="eyebrow mono">CONFIRMED EXOPLANET</span>
            <strong>{selected?.name ?? 'SELECT A WORLD'}</strong>
            <span className="mono">{selected?.host ?? 'HOST STAR UNKNOWN'}</span>
          </div>
          <MiniScatter planets={filtered} selected={selected} onSelect={onSelect} />
          <div className="exo-source-row mono">
            <span>DATA / NASA EXOPLANET ARCHIVE</span>
            <a href={ARCHIVE_SOURCE} target="_blank" rel="noreferrer">TAP QUERY <Icon name="external" size={11} /></a>
          </div>
        </div>

        <aside className="exo-detail panel">
          {selected ? (
            <>
              <div className="exo-detail-head">
                <div className="exo-orbit-icon" style={{ color: exoplanetColor(selected.equilibriumTempK, selected.radiusEarth) }}>
                  <span style={{ background: exoplanetColor(selected.equilibriumTempK, selected.radiusEarth) }} />
                </div>
                <span className="eyebrow mono">WORLD DOSSIER</span>
                <h2>{selected.name}</h2>
                <p className="mono">{selected.host} system · {formatValue(selected.distanceParsecs, 'pc', 1)}</p>
              </div>
              <div className="habit-card">
                <div className="habit-gauge" style={{ background: `conic-gradient(#00d9ff ${(score ?? 0) * 3.6}deg, rgba(255,255,255,.06) 0deg)` }}>
                  <span>{score === null ? '—' : score}</span>
                </div>
                <div>
                  <span className="mono">ESTIMATED HABITABILITY</span>
                  <strong>{score === null ? 'Insufficient data' : score > 70 ? 'Promising estimate' : score > 40 ? 'Low-confidence estimate' : 'Unlikely estimate'}</strong>
                  <p>Heuristic from temperature and radius. Not evidence of life.</p>
                </div>
              </div>
              <div className="exo-stat-list">
                <div><span>Radius</span><strong className="mono">{formatValue(selected.radiusEarth, 'R⊕')}</strong></div>
                <div><span>Mass</span><strong className="mono">{formatValue(selected.massEarth, 'M⊕')}</strong></div>
                <div><span>Orbital period</span><strong className="mono">{formatValue(selected.orbitalPeriodDays, 'days')}</strong></div>
                <div><span>Equilibrium temp.</span><strong className="mono">{formatValue(selected.equilibriumTempK, 'K', 0)}</strong></div>
                <div><span>Semi-major axis</span><strong className="mono">{formatValue(selected.semiMajorAxisAU, 'AU', 4)}</strong></div>
                <div><span>Eccentricity</span><strong className="mono">{formatValue(selected.eccentricity, '', 3)}</strong></div>
                <div><span>Distance</span><strong className="mono">{ly === null ? 'Not available' : `${formatValue(ly, 'ly', 1)}`}</strong></div>
                <div><span>Discovery</span><strong className="mono">{selected.discoveryYear ?? 'Not available'} · {selected.discoveryMethod}</strong></div>
              </div>
              <div className="exo-host">
                <span className="eyebrow mono">HOST STAR</span>
                <div className="host-stats">
                  <div><span>Temp.</span><strong className="mono">{formatValue(selected.starTempK, 'K', 0)}</strong></div>
                  <div><span>Radius</span><strong className="mono">{formatValue(selected.starRadiusSun, 'R☉')}</strong></div>
                  <div><span>Mass</span><strong className="mono">{formatValue(selected.starMassSun, 'M☉')}</strong></div>
                </div>
              </div>
              <div className="exo-detail-actions">
                <button className="btn btn-primary" onClick={() => setCompareOpen(true)}>
                  <Icon name="compare" size={14} /> Compare worlds
                </button>
                <a className="btn btn-ghost" href={`https://exoplanetarchive.ipac.caltech.edu/overview/${encodeURIComponent(selected.name)}`} target="_blank" rel="noreferrer">
                  Archive <Icon name="external" size={13} />
                </a>
              </div>
              <p className="source-note">
                "Not available" values are unknown in the archive. The habitability index is a
                transparent estimate, not a scientific conclusion.
              </p>
            </>
          ) : (
            <div className="result-empty"><span className="mono">SELECT A WORLD</span></div>
          )}
        </aside>
      </div>

      {compareOpen && (
        <CompareExoplanets planets={filtered} selected={selected} onClose={() => setCompareOpen(false)} />
      )}
    </div>
  )
}
