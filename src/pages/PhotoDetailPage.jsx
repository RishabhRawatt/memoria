import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Heart, MapPin, Calendar, Tag, Trash2, Loader2 } from 'lucide-react'
import { PageWrapper } from '../components/layout/PageWrapper'
import { fetchPhotoById } from '../services/photoService'
import { usePhotos } from '../hooks/usePhotos'
import { getThumbnailUrl } from '../utils/imageHelpers'
import { formatDate } from '../utils/formatDate'
import { tagColor } from '../utils/tagHelpers'

export function PhotoDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { editPhoto, removePhotoById } = usePhotos()
  const [photo, setPhoto] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data } = await fetchPhotoById(id)
      setPhoto(data)
      setLoading(false)
    }
    load()
  }, [id])

  const handleFavorite = async () => {
    if (!photo) return
    const updated = { is_favorite: !photo.is_favorite }
    await editPhoto(photo.id, updated)
    setPhoto((p) => ({ ...p, ...updated }))
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this photo? This cannot be undone.')) return
    await removePhotoById(photo.id)
    navigate('/')
  }

  if (loading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
        </div>
      </PageWrapper>
    )
  }

  if (!photo) {
    return (
      <PageWrapper>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <p className="text-memoria-muted">Photo not found.</p>
          <button onClick={() => navigate('/')} className="btn-primary">Go back</button>
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto px-4 py-8 min-h-screen">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost mb-6"
          id="photo-detail-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Gallery
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image */}
          <motion.div
            className="rounded-2xl overflow-hidden shadow-2xl glow-violet"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <img
              src={getThumbnailUrl(photo.storage_url, 1200)}
              alt={photo.title || 'Photo'}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Details */}
          <motion.div
            className="flex flex-col gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="font-display font-bold text-2xl text-white">
                  {photo.title || 'Untitled'}
                </h1>
                <button
                  onClick={handleFavorite}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all
                    ${photo.is_favorite ? 'bg-rose-500 text-white' : 'bg-white/5 text-memoria-muted hover:text-rose-400'}`}
                  id="detail-fav-btn"
                >
                  <Heart className={`w-5 h-5 ${photo.is_favorite ? 'fill-white' : ''}`} />
                </button>
              </div>

              {photo.notes && (
                <p className="text-memoria-muted text-sm leading-relaxed mb-4">{photo.notes}</p>
              )}

              <div className="space-y-2">
                {photo.location && (
                  <div className="flex items-center gap-2 text-sm text-memoria-muted">
                    <MapPin className="w-4 h-4 text-violet-400 shrink-0" />
                    {photo.location}
                  </div>
                )}
                {photo.taken_at && (
                  <div className="flex items-center gap-2 text-sm text-memoria-muted">
                    <Calendar className="w-4 h-4 text-violet-400 shrink-0" />
                    {formatDate(photo.taken_at)}
                  </div>
                )}
                {photo.uploaded_at && (
                  <div className="flex items-center gap-2 text-sm text-memoria-muted">
                    <Calendar className="w-4 h-4 text-violet-400/50 shrink-0" />
                    Uploaded {formatDate(photo.uploaded_at)}
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {photo.tags?.length > 0 && (
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-violet-400" />
                  <span className="text-white text-sm font-medium">Tags</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {photo.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${tagColor(tag)}`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Delete */}
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 text-rose-400/70 hover:text-rose-400 text-sm transition-colors mt-auto"
              id="detail-delete-btn"
            >
              <Trash2 className="w-4 h-4" />
              Delete this photo
            </button>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  )
}
