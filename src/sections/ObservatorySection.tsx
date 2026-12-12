import { useEffect, useMemo, useState } from 'react'
import { fetchApod } from '../lib/api'
import type { ApodEntry } from '../types'
import { TIMELINE } from '../data/observatory'
import { Icon } from '../components/Icon'

const today = new Date().toISOString().slice(0, 10)

function dateFromInput(value: string) {
  return value
}

export function ObservatorySection() {
  const [date, setDate] = useState('2022-07-12')
  const [apod, setApod] = useState<ApodEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [requested, setRequested] = useState(false)

  useEffect(() => {
    let live = true
    setLoading(true)
    const timer = window.setTimeout(() => {
      fetchApod(date).then((entry) => {
        if (!live) return
        setApod(entry)
        setLoading(false)
        setRequested(true)
      })
    }, 400)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [date])

  const event = useMemo(() => {
    const before = [...TIMELINE].filter((item) => item.date <= date)
    return before[before.length - 1] ?? TIMELINE[0]
  }, [date])

  const sliderValue = new Date(`${date}T12:00:00Z`).getTime()
  const min = new Date('1990-01-01T12:00:00Z').getTime()
  const max = new Date(`${today}T12:00:00Z`).getTime()
  const apodImage = apod?.hdurl || apod?.url
  const isImage = apod?.media_type === 'image'

  return (
    <div className="section-page obs-page">
      <div className="page-header">
        <div>
          <span className="eyebrow mono">09 / OBSERVATORY · TIME DOMAIN</span>
          <h1>Observatory</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-violet">NASA APOD LINK</span>
          <span className="mono">DATE / {date}</span>
        </div>
      </div>

      <div className="obs-layout">
        <aside className="obs-timeline-panel panel">
          <div className="panel-title-row">
            <span className="mono">MISSION CHRONOLOGY</span>
            <span className="mono dim">1990—2026</span>
          </div>
          <div className="obs-date-input">
            <span className="mono">TRAVEL TO DATE</span>
            <input
              type="date"
              min="1990-01-01"
              max={today}
              value={dateFromInput(date)}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <input
            className="date-slider"
            type="range"
            min={min}
            max={max}
            step={86400000}
            value={Number.isNaN(sliderValue) ? min : sliderValue}
            onChange={(event) => setDate(new Date(Number(event.target.value)).toISOString().slice(0, 10))}
            aria-label="Travel through astronomical time"
          />
          <div className="timeline-events">
            {TIMELINE.map((item) => (
              <button
                key={item.date}
                className={`timeline-event ${event.date === item.date ? 'is-active' : ''}`}
                onClick={() => setDate(item.date)}
              >
                <span className="timeline-line"><i /></span>
                <span className="timeline-copy">
                  <span className="mono">{item.date} · {item.category.toUpperCase()}</span>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </span>
              </button>
            ))}
          </div>
          <button className="text-button" onClick={() => setDate(today)}>
            Jump to today <Icon name="arrow" size={12} />
          </button>
        </aside>

        <div className="obs-viewer-wrap">
          <div className="obs-viewer panel">
            <div className="obs-viewer-top mono">
              <span>NASA ASTRONOMY PICTURE OF THE DAY</span>
              <span>{apod?.date ?? date}</span>
            </div>
            <div className="obs-image">
              {loading ? (
                <div className="obs-loading">
                  <span className="mono">REQUESTING NASA OBSERVATION…</span>
                  <span className="loading-bar"><i /></span>
                </div>
              ) : apod && isImage && apodImage ? (
                <img src={apodImage} alt={apod.alt || apod.title} />
              ) : (
                <div className="obs-unavailable">
                  <span className="mono">{apod ? 'NON-IMAGE APOD ENTRY' : 'APOD NOT AVAILABLE FOR THIS DATE'}</span>
                  <h3>{apod?.title ?? 'No observation loaded'}</h3>
                  <p>
                    {apod
                      ? 'This APOD entry is not a still image. Open the NASA source to view it.'
                      : requested
                        ? 'The NASA APOD service returned no entry for this date, or the browser could not reach the service. No image has been invented for this date.'
                        : 'Waiting for the date request.'}
                  </p>
                  {apod?.url && <a className="btn btn-primary" href={apod.permalink || apod.url} target="_blank" rel="noreferrer">Open NASA source <Icon name="external" size={13} /></a>}
                </div>
              )}
              <div className="obs-image-shade" />
            </div>
            <div className="obs-image-meta">
              <div>
                <span className="eyebrow mono">OBSERVATION / PUBLICATION</span>
                <strong>{apod?.date ?? date}</strong>
              </div>
              <div>
                <span className="eyebrow mono">SOURCE</span>
                <strong>NASA APOD</strong>
              </div>
              <div>
                <span className="eyebrow mono">CREDIT</span>
                <strong>{apod?.credit || apod?.copyright || 'NASA / not listed'}</strong>
              </div>
            </div>
          </div>
          <div className="obs-caption panel">
            <div>
              <span className="eyebrow mono">CURATED TIMELINE EVENT</span>
              <h2>{event.title}</h2>
              <p>{event.description}</p>
            </div>
            <a className="btn btn-ghost" href={event.source} target="_blank" rel="noreferrer">
              Mission source <Icon name="external" size={13} />
            </a>
          </div>
        </div>

        <aside className="obs-info panel">
          <div className="panel-title-row">
            <span className="mono">DATE RECORD</span>
            <span className="mono dim">NASA APOD</span>
          </div>
          <div className={`obs-status ${apod ? 'is-live' : ''}`}>
            <span className="tiny-dot" />
            {loading ? 'QUERYING' : apod ? 'RECORD AVAILABLE' : 'NOT AVAILABLE'}
          </div>
          <h2>{apod?.title ?? 'No APOD record'}</h2>
          <p className="obs-explanation">
            {apod?.explanation ?? 'No astronomical description is available for the selected date. The mission chronology on the left remains available.'}
          </p>
          <div className="obs-info-meta">
            <div><span className="mono">REQUESTED DATE</span><strong className="mono">{date}</strong></div>
            <div><span className="mono">APOD DATE</span><strong className="mono">{apod?.date ?? 'Not available'}</strong></div>
            <div><span className="mono">MEDIA</span><strong className="mono">{apod?.media_type ?? 'Not available'}</strong></div>
          </div>
          <p className="source-note">
            APOD entries can be photographs, composites, simulations or artist impressions.
            Read the NASA explanation before treating an image as a direct observation.
          </p>
          {apod && (
            <a className="btn btn-outline full" href={apod.permalink || 'https://science.nasa.gov/astronomy-picture-of-the-day/'} target="_blank" rel="noreferrer">
              Open on NASA <Icon name="external" size={13} />
            </a>
          )}
        </aside>
      </div>

      <div className="obs-foot mono">
        <span><Icon name="info" size={12} /> HISTORICAL DATA IS NOT REAL-TIME</span>
        <span>APOD / SCIENCE.NASA.GOV</span>
        <span>NO OBSERVATION IS INVENTED FOR MISSING DATES</span>
      </div>
    </div>
  )
}
