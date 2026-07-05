import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, CheckCircle, AlertCircle, Sparkles, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUpload } from '../../hooks/useUpload'
import { usePhotos } from '../../hooks/usePhotos'
import { normalizeTag, removeTag } from '../../utils/tagHelpers'
import { extractExif } from '../../utils/exifReader'

export function UploadModal({ isOpen, onClose }) {
  const fileInputRef = useRef(null)
  const { upload, isUploading, uploadProgress, compressionProgress, lastCompression } = useUpload()
  const { addNewPhoto } = usePhotos()

  const [dragOver, setDragOver] = useState(false)
  const [files, setFiles] = useState([])
  const [meta, setMeta] = useState({ title: '', notes: '', location: '', taken_at: '', tags: [] })
  const [tagInput, setTagInput] = useState('')
  const [exifFound, setExifFound] = useState(false)
  const [exifLoading, setExifLoading] = useState(false)
  const [phase, setPhase] = useState('pick') // pick | meta | uploading | done | error
  const [doneCount, setDoneCount] = useState(0)
  const [compressionSaved, setCompressionSaved] = useState(null)

  const reset = () => {
    setFiles([]); setMeta({ title: '', notes: '', location: '', taken_at: '', tags: [] })
    setTagInput(''); setPhase('pick'); setDoneCount(0)
    setExifFound(false); setExifLoading(false); setCompressionSaved(null)
  }
  const handleClose = () => { reset(); onClose() }

  // ── Accept files + read EXIF ──────────────────────────────────────────
  const acceptFiles = useCallback(async (fl) => {
    const ok = Array.from(fl)
      .filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type))
      .map((f) => ({ file: f, preview: URL.createObjectURL(f) }))
    if (!ok.length) return

    setFiles(ok)
    setPhase('meta')
    setExifFound(false)

    // Try EXIF on the first file
    setExifLoading(true)
    const exif = await extractExif(ok[0].file)
    setExifLoading(false)

    if (exif && (exif.taken_at || exif.location)) {
      setExifFound(true)
      setMeta((m) => ({
        ...m,
        taken_at: exif.taken_at || m.taken_at,
        location: exif.location || m.location,
      }))
    }
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false); acceptFiles(e.dataTransfer.files)
  }, [acceptFiles])

  const addTag = () => {
    const t = normalizeTag(tagInput)
    if (t && !meta.tags.includes(t)) setMeta((m) => ({ ...m, tags: [...m.tags, t] }))
    setTagInput('')
  }
  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag() }
    if (e.key === 'Backspace' && !tagInput && meta.tags.length)
      setMeta((m) => ({ ...m, tags: m.tags.slice(0, -1) }))
  }

  // ── Upload ────────────────────────────────────────────────────────────
  const handleUpload = async () => {
    setPhase('uploading')
    let ok = 0
    let totalSaved = 0

    for (const { file } of files) {
      const { url, path, error } = await upload(file)
      if (lastCompression?.savedPercent > 0) {
        totalSaved = Math.max(totalSaved, lastCompression.savedPercent)
      }
      if (error) { toast.error(`Failed: ${file.name}`); continue }

      const result = await addNewPhoto({
        storage_url: url, thumbnail_url: url, storage_path: path,
        title: meta.title || file.name.replace(/\.[^.]+$/, ''),
        notes: meta.notes, location: meta.location,
        taken_at: meta.taken_at || null, tags: meta.tags,
        is_favorite: false, uploaded_at: new Date().toISOString(),
      })
      if (!result.error) ok++
    }

    setDoneCount(ok)
    setCompressionSaved(totalSaved > 0 ? totalSaved : null)

    if (ok > 0) {
      setPhase('done')
      toast.success(`${ok} photo${ok !== 1 ? 's' : ''} uploaded!`)
    } else {
      setPhase('error')
    }
  }

  if (!isOpen) return null

  // ── Uploading progress ─────────────────────────────────────────────
  const isCompressing = uploadProgress > 0 && uploadProgress < 60
  const displayProgress = uploadProgress
  const progressLabel = isCompressing
    ? `Compressing… ${compressionProgress}%`
    : `Uploading… ${uploadProgress}%`

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
      >
        <motion.div
          className="relative w-full max-w-md bg-[#111] border border-[#222] rounded-2xl overflow-hidden"
          initial={{ scale: 0.95, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 12 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#1f1f1f]">
            <h2 className="font-semibold text-sm text-white">Upload photos</h2>
            <button onClick={handleClose} className="text-[#555] hover:text-white transition-colors" id="upload-close">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            {/* ── PICK ── */}
            {phase === 'pick' && (
              <div
                onDrop={onDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center gap-4 border-2 border-dashed rounded-xl p-10 cursor-pointer transition-all
                  ${dragOver ? 'border-violet-500/60 bg-violet-500/5' : 'border-[#2a2a2a] hover:border-[#3a3a3a]'}`}
                id="upload-dropzone"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all
                  ${dragOver ? 'bg-violet-500/20' : 'bg-[#1a1a1a]'}`}>
                  <Upload className={`w-5 h-5 ${dragOver ? 'text-violet-400' : 'text-[#555]'}`} />
                </div>
                <div className="text-center">
                  <p className="text-white text-sm font-medium mb-1">
                    {dragOver ? 'Drop here' : 'Drag & drop or click to browse'}
                  </p>
                  <p className="text-[#555] text-xs">JPEG, PNG, WEBP · auto-compressed · max 10 MB</p>
                </div>
                <input ref={fileInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp"
                  className="hidden" onChange={(e) => acceptFiles(e.target.files)} id="file-input" />
              </div>
            )}

            {/* ── META ── */}
            {phase === 'meta' && (
              <div className="space-y-3 animate-fade-up">
                {/* Thumbnails */}
                <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
                  {files.map(({ preview }, i) => (
                    <img key={i} src={preview} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                  ))}
                </div>

                {/* EXIF auto-fill badge */}
                {exifLoading && (
                  <div className="flex items-center gap-2 text-[#555] text-xs">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Reading photo metadata…
                  </div>
                )}
                {!exifLoading && exifFound && (
                  <div className="flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-2">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                    <p className="text-xs text-violet-300">
                      Date & location auto-filled from photo metadata
                    </p>
                  </div>
                )}

                <p className="text-[#555] text-xs">{files.length} photo{files.length > 1 ? 's' : ''} selected</p>

                <input className="input-clean" placeholder="Title (optional)" value={meta.title}
                  onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))} id="upload-title" />
                <textarea className="input-clean resize-none" rows={3} placeholder="Memory note…" value={meta.notes}
                  onChange={(e) => setMeta((m) => ({ ...m, notes: e.target.value }))} id="upload-notes" />
                <div className="grid grid-cols-2 gap-2">
                  <input className="input-clean" placeholder="Location" value={meta.location}
                    onChange={(e) => setMeta((m) => ({ ...m, location: e.target.value }))} id="upload-location" />
                  <input type="date" className="input-clean" value={meta.taken_at}
                    onChange={(e) => setMeta((m) => ({ ...m, taken_at: e.target.value }))} id="upload-date" />
                </div>

                {/* Tags */}
                {meta.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {meta.tags.map((t) => (
                      <button key={t} onClick={() => setMeta((m) => ({ ...m, tags: removeTag(m.tags, t) }))}
                        className="text-xs bg-[#1a1a1a] text-[#aaa] border border-[#2a2a2a] px-2.5 py-1 rounded-full flex items-center gap-1 hover:text-white">
                        {t} <X className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                )}
                <input className="input-clean text-xs" placeholder="Add tags… (Enter)" value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKey} id="upload-tag-input" />

                <div className="flex gap-2 pt-1">
                  <button onClick={reset} className="btn btn-ghost flex-1 justify-center text-xs">← Back</button>
                  <button onClick={handleUpload} className="btn btn-dark flex-1 justify-center text-xs" id="upload-submit-btn">
                    Upload {files.length > 1 ? `${files.length} photos` : 'photo'}
                  </button>
                </div>
              </div>
            )}

            {/* ── UPLOADING ── */}
            {phase === 'uploading' && (
              <div className="flex flex-col items-center gap-5 py-8">
                {/* Progress ring */}
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="#1f1f1f" strokeWidth="6" />
                    <circle cx="32" cy="32" r="28" fill="none"
                      stroke={isCompressing ? '#8b5cf6' : '#6d28d9'}
                      strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 28}`}
                      strokeDashoffset={`${2 * Math.PI * 28 * (1 - displayProgress / 100)}`}
                      style={{ transition: 'stroke-dashoffset 0.3s ease' }} />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-medium">
                    {displayProgress}%
                  </span>
                </div>
                <div className="text-center">
                  <p className="text-white text-sm font-medium">{progressLabel}</p>
                  {isCompressing && (
                    <p className="text-[#555] text-xs mt-1">Reducing file size before upload…</p>
                  )}
                </div>
              </div>
            )}

            {/* ── DONE ── */}
            {phase === 'done' && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <CheckCircle className="w-10 h-10 text-emerald-400" />
                <div>
                  <p className="text-white font-medium">{doneCount} photo{doneCount !== 1 ? 's' : ''} uploaded</p>
                  {compressionSaved && compressionSaved > 5 && (
                    <p className="text-[#555] text-xs mt-1">
                      <span className="text-emerald-400 font-medium">{compressionSaved}% smaller</span> after compression
                    </p>
                  )}
                </div>
                <button onClick={handleClose} className="btn btn-dark px-6" id="upload-done-btn">
                  View gallery
                </button>
              </div>
            )}

            {/* ── ERROR ── */}
            {phase === 'error' && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <AlertCircle className="w-10 h-10 text-rose-400" />
                <div>
                  <p className="text-white font-medium">Upload failed</p>
                  <p className="text-[#555] text-xs mt-1">Check your connection and try again.</p>
                </div>
                <button onClick={reset} className="btn btn-dark px-6" id="upload-retry-btn">Try again</button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
