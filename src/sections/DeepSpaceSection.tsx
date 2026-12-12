import { useMemo, useState } from 'react'
import type { DeepSpaceObject } from '../types'
import { searchNasaImages } from '../lib/api'
import { Icon } from '../components/Icon'
import { Lightbox } from '../components/Lightbox'

const CATEGORY_ORDER = ['All objects', 'Galaxies', 'Nebulae', 'Star Clusters', 'Black Holes', 'Supernovae', 'Cosmic Structures', 'Image library']

export function DeepSpaceSection({
  objects,
  selected,
  onSelect,
}: {
  objects: DeepSpaceObject[]
  selected: DeepSpaceObject | null
  onSelect: (object: DeepSpaceObject) => void
}) {
  const [category, setCategory] = useState('All objects')
  const [query, setQuery] = useState('')
  const [libraryResults, setLibraryResults] = useState<DeepSpaceObject[]>([])
  const [searching, setSearching] = useState(false)
  const [searchNote, setSearchNote] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<DeepSpaceObject | null>(null)

  const gallery = useMemo(() => [...objects, ...libraryResults], [objects, libraryResults])
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return gallery.filter((object) => {
      if (category !== 'All objects' && object.category !== category) return false
      if (term && !object.title.toLowerCase().includes(term) && !object.description.toLowerCase().includes(term)) return false
      return true
    })
  }, [gallery, category, query])

  const searchLibrary = async () => {
    if (!query.trim()) {
      setSearchNote('Enter an object or subject before searching the NASA image library.')
      return
    }
    setSearching(true)
    setSearchNote(null)
    const results = await searchNasaImages(query)
    setLibraryResults(results)
    setSearching(false)
    setSearchNote(
      results.length > 0
        ? `${results.length} NASA image-library results loaded. These are thumbnails; open one for its source record.`
        : 'The NASA image library did not return results. The curated atlas is still available.',
    )
  }

  const active = selected ?? gallery[0]
  const lightboxIndex = lightbox ? gallery.findIndex((object) => object.id === lightbox.id) : -1

  return (
    <div className="section-page deep-page">
      <div className="page-header">
        <div>
          <span className="eyebrow mono">08 / DEEP FIELD · NASA IMAGE ATLAS</span>
          <h1>Deep Space</h1>
        </div>
        <div className="page-header-meta">
          <span className="status-pill is-violet">OBSERVATION ATLAS</span>
          <span className="mono">{gallery.length} OBJECTS INDEXED</span>
        </div>
      </div>

      <div className="deep-toolbar panel">
        <label className="input-with-icon deep-search">
          <Icon name="search" size={15} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search nebulae, galaxies, clusters…" />
        </label>
        <div className="category-chips">
          {CATEGORY_ORDER.map((item) => (
            <button key={item} className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>
              {item === 'All objects' ? 'All' : item}
            </button>
          ))}
        </div>
        <button className="btn btn-outline" onClick={searchLibrary} disabled={searching}>
          {searching ? 'QUERYING…' : 'QUERY NASA LIBRARY'} <Icon name="external" size={13} />
        </button>
      </div>
      {searchNote && <div className="deep-search-note mono">{searchNote}</div>}

      <div className="deep-layout">
        <aside className="deep-feature panel">
          {active && (
            <>
              <div className="deep-feature-image">
                <img src={active.image.startsWith('http') ? active.image : `/${active.image}`} alt={active.title} />
                <span className="deep-kind mono">{active.mediaKind ?? 'NASA IMAGE'}</span>
              </div>
              <div className="deep-feature-copy">
                <div className="panel-title-row">
                  <span className="mono">{active.category.toUpperCase()}</span>
                  <span className="mono dim">{active.date}</span>
                </div>
                <h2>{active.title}</h2>
                <p>{active.description}</p>
                <p className="source-note">{active.sourceDescription.slice(0, 210)}{active.sourceDescription.length > 210 ? '…' : ''}</p>
                <div className="deep-source-meta mono">
                  <span>SOURCE / {active.center}</span>
                  <span>NASA ID / {active.nasaId.slice(0, 18)}</span>
                </div>
                <button className="btn btn-primary full" onClick={() => setLightbox(active)}>
                  Open full observation <Icon name="expand" size={14} />
                </button>
              </div>
            </>
          )}
        </aside>

        <div className="deep-gallery">
          {filtered.map((object) => (
            <button
              key={`${object.id}-${object.date}`}
              className={`deep-card ${active?.id === object.id ? 'is-active' : ''}`}
              onClick={() => {
                if (!object.image.startsWith('http')) onSelect(object)
                setLightbox(object)
              }}
            >
              <img src={object.image.startsWith('http') ? object.image : `/${object.image}`} alt={object.title} loading="lazy" />
              <span className="deep-card-shade" />
              <span className="deep-card-category mono">{object.category}</span>
              <span className="deep-card-copy">
                <strong>{object.title}</strong>
                <span className="mono">{object.date} · {object.center.split('/')[0]}</span>
              </span>
              <span className="deep-card-open"><Icon name="expand" size={13} /></span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="deep-empty panel">
              <span className="mono">NO OBJECTS MATCH</span>
              <p>Clear the filter, or query the NASA image library for a new subject.</p>
            </div>
          )}
        </div>
      </div>

      <div className="deep-foot mono">
        <span><Icon name="info" size={12} /> OBSERVATIONS, COMPOSITES AND RECONSTRUCTIONS ARE LABELLED</span>
        <span>SOURCE / NASA IMAGE AND VIDEO LIBRARY</span>
        <span>DATES REFER TO RELEASE OR OBSERVATION RECORDS</span>
      </div>

      <Lightbox
        item={lightbox}
        onClose={() => setLightbox(null)}
        onNext={lightboxIndex >= 0 ? () => setLightbox(gallery[(lightboxIndex + 1) % gallery.length]) : undefined}
        onPrev={lightboxIndex >= 0 ? () => setLightbox(gallery[(lightboxIndex - 1 + gallery.length) % gallery.length]) : undefined}
      />
    </div>
  )
}
