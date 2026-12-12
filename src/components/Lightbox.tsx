import type { DeepSpaceObject, MarsPhoto } from '../types'
import { Icon } from './Icon'

type Item = DeepSpaceObject | MarsPhoto

export function Lightbox({
  item,
  onClose,
  onNext,
  onPrev,
  kind = 'deep',
}: {
  item: Item | null
  onClose: () => void
  onNext?: () => void
  onPrev?: () => void
  kind?: 'deep' | 'mars'
}) {
  if (!item) return null
  const isMars = kind === 'mars'
  return (
    <div className="lightbox" onMouseDown={onClose}>
      <button className="lightbox-close icon-button" onClick={onClose} aria-label="Close image">
        <Icon name="close" size={20} />
      </button>
      {onPrev && (
        <button className="lightbox-nav prev" onClick={(event) => { event.stopPropagation(); onPrev() }} aria-label="Previous image">
          <Icon name="chevron" size={24} style={{ transform: 'rotate(180deg)' }} />
        </button>
      )}
      <div className="lightbox-body" onMouseDown={(event) => event.stopPropagation()}>
        <div className="lightbox-image-wrap">
          <img src={item.image.startsWith('http') ? item.image : `/${item.image}`} alt={item.title} />
          <div className="lightbox-frame mono">
            <span>{isMars ? (item as MarsPhoto).rover.toUpperCase() : (item as DeepSpaceObject).category.toUpperCase()}</span>
            <span>{item.date}</span>
          </div>
        </div>
        <div className="lightbox-info">
          <div className="eyebrow mono">{isMars ? 'MARS SURFACE ARCHIVE' : 'DEEP SPACE ATLAS'}</div>
          <h2>{item.title}</h2>
          <p className="lightbox-desc">{item.description}</p>
          <div className="lightbox-meta">
            <div>
              <span className="mono">OBSERVATION / PUBLICATION</span>
              <strong>{item.date}</strong>
            </div>
            <div>
              <span className="mono">SOURCE</span>
              <strong>{item.center}</strong>
            </div>
            <div>
              <span className="mono">MEDIA TYPE</span>
              <strong>{isMars ? 'Surface photograph' : (item as DeepSpaceObject).mediaKind}</strong>
            </div>
            <div>
              <span className="mono">NASA ID</span>
              <strong>{item.nasaId}</strong>
            </div>
          </div>
          <p className="source-note">
            {isMars
              ? 'Surface image from a NASA Mars rover. Rover images are not a live video feed and may be processed.'
              : 'NASA image from the public image library. Composite, processed or reconstructed imagery is identified above where known.'}
          </p>
          <a className="btn btn-primary" href={item.source} target="_blank" rel="noreferrer">
            View NASA source <Icon name="external" size={14} />
          </a>
        </div>
      </div>
      {onNext && (
        <button className="lightbox-nav next" onClick={(event) => { event.stopPropagation(); onNext() }} aria-label="Next image">
          <Icon name="chevron" size={24} />
        </button>
      )}
    </div>
  )
}
