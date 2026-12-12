import { useState } from 'react'
import { PLANETS } from '../data/solarSystem'
import { Icon } from './Icon'

const ROWS: { key: keyof (typeof PLANETS)[number]; label: string; format: (planet: (typeof PLANETS)[number]) => string }[] = [
  { key: 'radiusKm', label: 'Mean radius', format: (p) => `${p.radiusKm.toLocaleString()} km` },
  { key: 'massEarth', label: 'Mass', format: (p) => `${p.massEarth.toLocaleString()} M⊕` },
  { key: 'gravity', label: 'Surface gravity', format: (p) => `${p.gravity.toFixed(2)} m/s²` },
  { key: 'avgTempC', label: 'Average temperature', format: (p) => `${p.avgTempC > 0 ? '+' : ''}${p.avgTempC} °C` },
  { key: 'orbitalPeriodDays', label: 'Orbital period', format: (p) => `${p.orbitalPeriodDays.toLocaleString()} days` },
  { key: 'rotationPeriodHours', label: 'Rotation period', format: (p) => `${Math.abs(p.rotationPeriodHours).toLocaleString()} h` },
  { key: 'distanceAU', label: 'Distance from Sun', format: (p) => `${p.distanceAU.toFixed(3)} AU` },
]

export function CompareModal({
  open,
  onClose,
  initial,
}: {
  open: boolean
  onClose: () => void
  initial: string
}) {
  const [selected, setSelected] = useState<string[]>(() =>
    [initial, initial === 'earth' ? 'mars' : 'earth', 'jupiter'].filter(
      (value, index, list) => list.indexOf(value) === index,
    ),
  )

  if (!open) return null
  const worlds = PLANETS.filter((planet) => selected.includes(planet.id))
  const toggle = (id: string) => {
    setSelected((current) => {
      if (current.includes(id)) return current.length > 1 ? current.filter((item) => item !== id) : current
      if (current.length >= 3) return [...current.slice(1), id]
      return [...current, id]
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="compare-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow mono">SOLAR SYSTEM / COMPARISON</span>
            <h2>Worlds, side by side</h2>
            <p>Compare measured planetary parameters. Select up to three worlds.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close comparison">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="compare-pickers">
          {PLANETS.map((planet) => (
            <button
              key={planet.id}
              className={`compare-picker ${selected.includes(planet.id) ? 'is-active' : ''}`}
              onClick={() => toggle(planet.id)}
            >
              <span style={{ backgroundImage: `url(${planet.texture})` }} />
              {planet.name}
            </button>
          ))}
        </div>
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>PARAMETER</th>
                {worlds.map((world) => (
                  <th key={world.id}>
                    <span className="compare-thumb" style={{ backgroundImage: `url(${world.texture})` }} />
                    <strong>{world.name}</strong>
                    <small className="mono">{world.subtitle}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key as string}>
                  <td>{row.label}</td>
                  {worlds.map((world) => (
                    <td key={world.id} className="mono">{row.format(world)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td>Atmosphere</td>
                {worlds.map((world) => (
                  <td key={world.id} className="compare-small">{world.atmosphere}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="modal-foot mono">
          <span>SOURCE / NASA PLANETARY FACT SHEETS · JPL SSD</span>
          <span>VALUES ARE REFERENCE MEANS</span>
        </div>
      </section>
    </div>
  )
}
