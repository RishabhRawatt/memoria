import { CardFront } from './CardFront'
import { CardBack } from './CardBack'

/**
 * PhotoCard — hover flips to back (preview), click opens lightbox.
 * CSS perspective is set on the outer wrapper here via inline style 
 * so each card has its own perspective origin.
 */
export function PhotoCard({ photo, onUpdate, onOpenLightbox }) {
  const handleToggleFavorite = (e) => {
    if (e) e.stopPropagation()
    onUpdate(photo.id, { is_favorite: !photo.is_favorite })
  }

  return (
    <div
      className="photo-card animate-fade-up"
      style={{ perspective: '1000px' }}
      onClick={() => onOpenLightbox(photo)}
      id={`photo-card-${photo.id}`}
    >
      <div className="flip-inner">
        <CardFront photo={photo} onToggleFavorite={handleToggleFavorite} />
        <CardBack photo={photo} />
      </div>
    </div>
  )
}
