import { useState, useCallback } from 'react'
import { uploadPhoto, deleteStorageFile } from '../services/storageService'
import { supabase } from '../services/supabase'

/**
 * Hook that handles file upload with compression + storage.
 */
export function useUpload() {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [compressionProgress, setCompressionProgress] = useState(0)
  const [uploadError, setUploadError] = useState(null)
  const [lastCompression, setLastCompression] = useState(null)

  const upload = useCallback(async (file) => {
    setIsUploading(true)
    setUploadError(null)
    setUploadProgress(5)
    setCompressionProgress(0)
    setLastCompression(null)

    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id || 'anonymous'

    setUploadProgress(10)

    const { url, path, error, compression } = await uploadPhoto(
      file,
      userId,
      (p) => {
        // p = 0–100 from browser-image-compression
        setCompressionProgress(p)
        setUploadProgress(10 + Math.round(p * 0.5)) // 10% → 60%
      }
    )

    setCompressionProgress(100)
    setUploadProgress(85)

    if (compression) setLastCompression(compression)

    if (error) {
      setUploadError(error.message)
      setIsUploading(false)
      setUploadProgress(0)
      return { url: null, path: null, error }
    }

    setUploadProgress(100)
    setTimeout(() => {
      setIsUploading(false)
      setUploadProgress(0)
      setCompressionProgress(0)
    }, 500)

    return { url, path, error: null }
  }, [])

  const removeFile = useCallback(async (filePath) => {
    const { error } = await deleteStorageFile(filePath)
    return { error }
  }, [])

  return {
    upload, removeFile,
    isUploading, uploadProgress, compressionProgress,
    uploadError, lastCompression,
  }
}
