import { PhotoCard } from './PhotoCard'
import { ImageOff } from 'lucide-react'

// Random-ish heights for skeleton cards
const SKELETON_HEIGHTS = [220, 280, 200, 320, 240, 260, 300, 180]

export function GalleryGrid({ photos, onUpdate, isLoading, onOpenLightbox }) {
  if (isLoading) {
    return (
      <div className="masonry">
        {SKELETON_HEIGHTS.map((h, i) => (
          <div key={i} className="masonry-item">
            <div className="skeleton" style={{ height: h }} />
          </div>
        ))}
      </div>
    )
  }

  if (!photos || photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#1a1a1a] flex items-center justify-center">
          <ImageOff className="w-6 h-6 text-[#444]" />
        </div>
        <p className="text-[#555] text-sm">No memories found</p>
      </div>
    )
  }

  return (
    <div className="masonry">
      {photos.map((photo) => (
        <div key={photo.id} className="masonry-item">
          <PhotoCard
            photo={photo}
            onUpdate={onUpdate}
            onOpenLightbox={onOpenLightbox}
          />
        </div>
      ))}
    </div>
  )
}
