import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Navbar } from '../components/layout/Navbar'
import { PageWrapper } from '../components/layout/PageWrapper'
import { GalleryGrid } from '../components/gallery/GalleryGrid'
import { SearchBar } from '../components/filters/SearchBar'
import { TagFilter } from '../components/filters/TagFilter'
import { UploadModal } from '../components/upload/UploadModal'
import { LightboxModal } from '../components/gallery/LightboxModal'
import { usePhotos } from '../hooks/usePhotos'
import { useAdmin } from '../hooks/useAdmin'

export function GalleryPage() {
  const [uploadOpen, setUploadOpen] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState(null)

  const { filteredPhotos, isLoading, error, editPhoto, removePhotoById } = usePhotos()
  const { isAdmin } = useAdmin()

  return (
    <PageWrapper>
      <Navbar onUploadClick={() => setUploadOpen(true)} />

      {/* ── Filter bar ── */}
      <div className="sticky top-14 z-30 bg-[#0f0f0f] border-b border-[#1a1a1a]">
        <div className="max-w-screen-xl mx-auto px-5 py-3 flex items-center gap-4">
          <SearchBar />
          <div className="h-5 w-px bg-[#222] flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <TagFilter />
          </div>
        </div>
      </div>

      {/* ── Gallery ── */}
      <main className="max-w-screen-xl mx-auto px-5 py-6">
        {error && (
          <p className="text-rose-400/70 text-xs mb-4">{error}</p>
        )}
        <GalleryGrid
          photos={filteredPhotos}
          onUpdate={editPhoto}
          isLoading={isLoading}
          isAdmin={isAdmin}
          onOpenLightbox={setLightboxPhoto}
        />
      </main>

      {/* ── Modals (admin only for upload) ── */}
      {isAdmin && (
        <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} />
      )}

      <AnimatePresence>
        {lightboxPhoto && (
          <LightboxModal
            key="lightbox"
            photo={lightboxPhoto}
            photos={filteredPhotos}
            onClose={() => setLightboxPhoto(null)}
            onUpdate={editPhoto}
            onDelete={removePhotoById}
            isAdmin={isAdmin}
          />
        )}
      </AnimatePresence>
    </PageWrapper>
  )
}
