import { Heart } from 'lucide-react'

export function CardFront({ photo, onToggleFavorite }) {
  const handleFav = (e) => {
    e.stopPropagation()
    onToggleFavorite()
  }

  return (
    <div className="card-front">
      <img
        src={photo.thumbnail_url || photo.storage_url}
        alt={photo.title || 'Memory'}
        loading="lazy"
      />

      {/* Favourite badge */}
      {photo.is_favorite && (
        <button
          onClick={handleFav}
          className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center"
          style={{ zIndex: 2 }}
        >
          <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
        </button>
      )}
    </div>
  )
}
