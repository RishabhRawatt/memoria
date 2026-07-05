import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, ChevronLeft, ChevronRight, Heart, MapPin,
  Calendar, Tag, Save, Loader2, Trash2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { normalizeTag, removeTag } from '../../utils/tagHelpers'
import { formatDate } from '../../utils/formatDate'

export function LightboxModal({ photo, photos, onClose, onUpdate, onDelete, isAdmin }) {
  const startIdx = photos.findIndex((p) => p.id === photo?.id)
  const [idx, setIdx] = useState(startIdx === -1 ? 0 : startIdx)
  const [active, setActive] = useState(photos[startIdx] || photo)

  // Edit state (admin)
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [location, setLocation] = useState('')
  const [takenAt, setTakenAt] = useState('')
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const p = photos[idx]
    if (!p) return
    setActive(p)
    setTitle(p.title || '')
    setNotes(p.notes || '')
    setLocation(p.location || '')
    setTakenAt(p.taken_at || '')
    setTags(p.tags || [])
    setTagInput('')
  }, [idx, photos])

  const goTo = useCallback((dir) => {
    setIdx((i) => Math.max(0, Math.min(photos.length - 1, i + dir)))
  }, [photos.length])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') goTo(1)
      if (e.key === 'ArrowLeft') goTo(-1)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, goTo])

  const addTag = () => {
    const t = normalizeTag(tagInput)
    if (t && !tags.includes(t)) setTags((p) => [...p, t])
    setTagInput('')
  }
  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag() }
    if (e.key === 'Backspace' && !tagInput && tags.length) setTags((p) => p.slice(0, -1))
  }

  // ── Save ─────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true)
    const { error } = await onUpdate(active.id, {
      title, notes, location, taken_at: takenAt || null, tags,
    })
    setSaving(false)
    if (error) {
      toast.error('Could not save changes')
    } else {
      toast.success('Changes saved')
    }
  }

  // ── Favourite ─────────────────────────────────────────────────────
  const handleFavorite = async () => {
    const next = !active.is_favorite
    setActive((p) => ({ ...p, is_favorite: next }))
    const { error } = await onUpdate(active.id, { is_favorite: next })
    if (error) {
      setActive((p) => ({ ...p, is_favorite: !next }))
      toast.error('Could not update favourite')
    } else {
      toast(next ? '❤️ Added to favourites' : '🤍 Removed from favourites', {
        duration: 1800,
      })
    }
  }

  // ── Delete — custom toast confirm ─────────────────────────────────
  const handleDelete = () => {
    toast.custom(
      (t) => (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 shadow-2xl"
        >
          <p className="text-white text-sm font-medium">Delete this photo?</p>
          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                toast.dismiss(t.id)
                const loadingId = toast.loading('Deleting…')
                const { error } = await onDelete(active.id)
                toast.dismiss(loadingId)
                if (error) {
                  toast.error('Could not delete photo')
                } else {
                  toast.success('Photo deleted')
                  onClose()
                }
              }}
              className="text-xs font-medium bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition-colors"
            >
              Delete
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="text-xs font-medium text-[#888] hover:text-white px-3 py-1.5 rounded-lg transition-colors border border-[#2a2a2a] hover:border-[#444]"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      ),
      { duration: 8000, position: 'bottom-center' }
    )
  }

  if (!active) return null

  return (
    <AnimatePresence>
      <motion.div
        className="lightbox-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      >
        {/* Close */}
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
          id="lightbox-close">
          <X className="w-4 h-4" />
        </button>

        {/* Prev */}
        {idx > 0 && (
          <button onClick={() => goTo(-1)}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            id="lightbox-prev">
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {/* Next */}
        {idx < photos.length - 1 && (
          <button onClick={() => goTo(1)}
            className="absolute right-[360px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            id="lightbox-next">
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <motion.div
          className="relative flex h-full w-full max-w-screen-xl mx-auto overflow-hidden"
          initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {/* Image */}
          <div className="flex-1 flex items-center justify-center p-8 pr-4 min-w-0">
            <AnimatePresence mode="wait">
              <motion.img
                key={active.id}
                src={active.storage_url || active.thumbnail_url}
                alt={active.title || 'Memory'}
                className="max-w-full max-h-[90vh] rounded-xl object-contain shadow-2xl"
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
              />
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="w-[340px] flex-shrink-0 bg-[#111] border-l border-[#1f1f1f] flex flex-col overflow-y-auto">

            {/* Top bar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1f1f1f]">
              <span className="text-[#555] text-xs">{idx + 1} / {photos.length}</span>
              <div className="flex items-center gap-2">
                <button onClick={handleFavorite}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors
                    ${active.is_favorite ? 'bg-rose-500/20 text-rose-400' : 'bg-[#1a1a1a] text-[#555] hover:text-rose-400'}`}
                  id="lightbox-fav-btn">
                  <Heart className={`w-4 h-4 ${active.is_favorite ? 'fill-rose-400' : ''}`} />
                </button>
                {isAdmin && (
                  <button onClick={handleDelete}
                    className="w-8 h-8 rounded-full bg-[#1a1a1a] text-[#555] hover:text-rose-400 flex items-center justify-center transition-colors"
                    id="lightbox-delete-btn">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-5 py-5 flex flex-col gap-4">
              {isAdmin ? (
                <>
                  <div>
                    <label className="text-[#555] text-xs mb-1.5 block">Title</label>
                    <input className="input-clean" placeholder="Untitled memory"
                      value={title} onChange={(e) => setTitle(e.target.value)} id="lightbox-title" />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs mb-1.5 block">Notes</label>
                    <textarea className="input-clean resize-none" rows={5}
                      placeholder="Write a memory or note…"
                      value={notes} onChange={(e) => setNotes(e.target.value)} id="lightbox-notes" />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Location
                    </label>
                    <input className="input-clean" placeholder="Where was this?"
                      value={location} onChange={(e) => setLocation(e.target.value)} id="lightbox-location" />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Date taken
                    </label>
                    <input type="date" className="input-clean"
                      value={takenAt} onChange={(e) => setTakenAt(e.target.value)} id="lightbox-date" />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs mb-1.5 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Tags
                    </label>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {tags.map((t) => (
                          <button key={t} onClick={() => setTags(removeTag(tags, t))}
                            className="text-xs bg-[#222] text-[#aaa] hover:text-white px-2.5 py-1 rounded-full flex items-center gap-1 transition-colors">
                            {t} <X className="w-2.5 h-2.5" />
                          </button>
                        ))}
                      </div>
                    )}
                    <input className="input-clean text-xs" placeholder="Add tag (Enter)"
                      value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKey} id="lightbox-tag-input" />
                  </div>
                  {active.uploaded_at && (
                    <p className="text-[11px] text-[#444]">Uploaded {formatDate(active.uploaded_at)}</p>
                  )}
                </>
              ) : (
                /* Public read-only */
                <>
                  {active.title && (
                    <h2 className="text-white font-semibold text-base">{active.title}</h2>
                  )}
                  {active.notes && (
                    <p className="text-[#888] text-sm leading-relaxed">{active.notes}</p>
                  )}
                  {!active.title && !active.notes && (
                    <p className="text-[#444] text-sm italic">No notes for this photo</p>
                  )}
                  <div className="flex flex-col gap-2 mt-2">
                    {active.location && (
                      <span className="flex items-center gap-2 text-xs text-[#666]">
                        <MapPin className="w-3.5 h-3.5 text-[#444]" />{active.location}
                      </span>
                    )}
                    {active.taken_at && (
                      <span className="flex items-center gap-2 text-xs text-[#666]">
                        <Calendar className="w-3.5 h-3.5 text-[#444]" />{formatDate(active.taken_at)}
                      </span>
                    )}
                  </div>
                  {active.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {active.tags.map((t) => (
                        <span key={t} className="text-xs bg-[#1a1a1a] text-[#888] border border-[#2a2a2a] px-2.5 py-1 rounded-full">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Save (admin only) */}
            {isAdmin && (
              <div className="px-5 py-4 border-t border-[#1f1f1f]">
                <button onClick={handleSave} disabled={saving}
                  className="btn btn-dark w-full justify-center" id="lightbox-save-btn">
                  {saving
                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    : <><Save className="w-3.5 h-3.5" /> Save changes</>
                  }
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
