import { useEffect, useMemo, useRef, useState } from 'react'
import type { SearchEntry } from '../types'
import { Icon } from './Icon'

const categoryIcon = (category: string) => {
  if (category === 'Planet' || category === 'Moon') return 'solar' as const
  if (category === 'Exoplanet') return 'exoplanets' as const
  if (category === 'Mission') return 'mission-control' as const
  if (category === 'Spacecraft') return 'spacecraft' as const
  return 'deep-space' as const
}

export function SearchOverlay({
  open,
  onClose,
  entries,
  onSelect,
  history,
  onAddHistory,
  onClearHistory,
}: {
  open: boolean
  onClose: () => void
  entries: SearchEntry[]
  onSelect: (entry: SearchEntry) => void
  history: string[]
  onAddHistory: (term: string) => void
  onClearHistory: () => void
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      setQuery('')
      setActiveIndex(0)
      return
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    return () => window.clearTimeout(timer)
  }, [open])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) {
      return entries
        .filter((entry) => ['Earth', 'Mars', 'Jupiter', 'James Webb Space Telescope', 'TOI-5160 b', 'Carina Nebula'].includes(entry.name))
        .slice(0, 7)
    }
    return entries
      .map((entry) => {
        const name = entry.name.toLowerCase()
        const subtitle = entry.subtitle.toLowerCase()
        const score = name === term ? 5 : name.startsWith(term) ? 4 : name.includes(term) ? 3 : subtitle.includes(term) ? 1 : 0
        return { entry, score }
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
      .slice(0, 16)
      .map((item) => item.entry)
  }, [entries, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  const commit = (entry: SearchEntry) => {
    onAddHistory(query.trim() || entry.name)
    onSelect(entry)
    onClose()
  }

  return (
    <div className="overlay-backdrop search-backdrop" onMouseDown={onClose}>
      <section className="search-panel" onMouseDown={(event) => event.stopPropagation()} aria-label="Search INFINITE">
        <div className="search-input-row">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActiveIndex((index) => Math.min(results.length - 1, index + 1))
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActiveIndex((index) => Math.max(0, index - 1))
              }
              if (event.key === 'Enter' && results[activeIndex]) commit(results[activeIndex])
              if (event.key === 'Escape') onClose()
            }}
            placeholder="Search planets, exoplanets, missions, nebulae…"
            aria-label="Search all objects"
          />
          <button className="keycap" onClick={onClose}>
            ESC
          </button>
        </div>
        <div className="search-content">
          {!query && history.length > 0 && (
            <div className="search-history">
              <div className="search-section-head">
                <span className="mono">RECENT SEARCHES</span>
                <button className="text-button" onClick={onClearHistory}>
                  Clear
                </button>
              </div>
              <div className="history-list">
                {history.slice(0, 4).map((term) => (
                  <button key={term} onClick={() => setQuery(term)}>
                    <Icon name="reset" size={12} />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="search-section-head">
            <span className="mono">{query ? `${results.length} MATCHES` : 'FEATURED OBJECTS'}</span>
            <span className="mono dim">NASA INDEX / LOCAL + ARCHIVE</span>
          </div>
          <div className="search-results">
            {results.map((entry, index) => (
              <button
                key={`${entry.category}-${entry.id}`}
                className={`search-result ${index === activeIndex ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(entry)}
              >
                <span className="search-result-icon">
                  <Icon name={categoryIcon(entry.category)} size={17} />
                </span>
                <span className="search-result-copy">
                  <strong>{entry.name}</strong>
                  <span className="mono">{entry.subtitle}</span>
                </span>
                <span className="search-category mono">{entry.category}</span>
                <Icon name="arrow" size={14} />
              </button>
            ))}
            {results.length === 0 && (
              <div className="search-empty">
                <span className="mono">NO INDEXED MATCH</span>
                <p>Try a planet name, a host star, a mission or a nebula.</p>
              </div>
            )}
          </div>
        </div>
        <div className="search-footer mono">
          <span><span className="keycap">↑</span><span className="keycap">↓</span> NAVIGATE</span>
          <span><span className="keycap">↵</span> OPEN</span>
          <span>EXOPLANET SNAPSHOT / NASA ARCHIVE</span>
        </div>
      </section>
    </div>
  )
}
