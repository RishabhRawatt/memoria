import { useEffect, useCallback } from 'react'
import { useGalleryStore } from '../store/galleryStore'
import { fetchPhotos, createPhoto, updatePhoto, deletePhoto } from '../services/photoService'
import { DEMO_PHOTOS } from '../constants/demoData'

// Demo mode: Supabase not yet configured
const IS_DEMO = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

export function usePhotos() {
  const {
    photos, isLoading, error,
    setPhotos, setLoading, setError,
    addPhoto, updatePhotoInStore, removePhoto,
    filteredPhotos, allTags,
  } = useGalleryStore()

  const loadPhotos = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (IS_DEMO) {
      setPhotos(DEMO_PHOTOS)
      setLoading(false)
      return
    }

    // Public fetch — RLS policy allows anyone to read all photos
    const { data, error: err } = await fetchPhotos()
    if (err) setError(err.message)
    else setPhotos(data || [])
    setLoading(false)
  }, [setLoading, setError, setPhotos])

  useEffect(() => { loadPhotos() }, [loadPhotos])

  const addNewPhoto = useCallback(async (payload) => {
    if (IS_DEMO) {
      const fakePhoto = { id: `demo-${Date.now()}`, ...payload }
      addPhoto(fakePhoto)
      return { data: fakePhoto, error: null }
    }
    const { data, error: err } = await createPhoto(payload)
    if (err) return { error: err }
    addPhoto(data)
    return { data, error: null }
  }, [addPhoto])

  const editPhoto = useCallback(async (id, updates) => {
    if (IS_DEMO) {
      updatePhotoInStore(id, updates)
      return { data: { id, ...updates }, error: null }
    }
    const { data, error: err } = await updatePhoto(id, updates)
    if (err) return { error: err }
    updatePhotoInStore(id, data)
    return { data, error: null }
  }, [updatePhotoInStore])

  const removePhotoById = useCallback(async (id) => {
    if (IS_DEMO) { removePhoto(id); return { error: null } }
    const { error: err } = await deletePhoto(id)
    if (err) return { error: err }
    removePhoto(id)
    return { error: null }
  }, [removePhoto])

  return {
    photos,
    filteredPhotos: filteredPhotos(),
    allTags: allTags(),
    isLoading,
    error,
    isDemo: IS_DEMO,
    loadPhotos,
    addNewPhoto,
    editPhoto,
    removePhotoById,
  }
}
