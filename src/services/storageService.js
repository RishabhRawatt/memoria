import { supabase } from './supabase'
import { BUCKET_NAME, ALLOWED_FILE_TYPES, MAX_FILE_SIZE_BYTES } from '../constants/config'
import imageCompression from 'browser-image-compression'

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

function isCloudinaryConfigured() {
  return Boolean(cloudName && uploadPreset)
}

/**
 * Validate file before upload.
 */
export function validateFile(file) {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WEBP images are allowed.' }
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size must be under ${import.meta.env.VITE_MAX_UPLOAD_SIZE_MB || 10}MB.`,
    }
  }
  return { valid: true, error: null }
}

/**
 * Compress an image before upload.
 * Skips files already under 400 KB. Returns savings info.
 */
export async function compressImage(file, onProgress) {
  if (file.size < 400 * 1024) {
    return { file, savedBytes: 0, savedPercent: 0 }
  }

  const options = {
    maxSizeMB: 1.2,
    maxWidthOrHeight: 2400,
    useWebWorker: true,
    fileType: file.type,
    initialQuality: 0.85,
    onProgress,
  }

  try {
    const compressed = await imageCompression(file, options)
    const savedBytes = file.size - compressed.size
    const savedPercent = Math.round((savedBytes / file.size) * 100)
    return { file: compressed, savedBytes, savedPercent }
  } catch {
    // Compression failed — fall back to original
    return { file, savedBytes: 0, savedPercent: 0 }
  }
}

/**
 * Upload a file — compresses first, then sends to Cloudinary or Supabase Storage.
 */
export async function uploadPhoto(file, userId, onCompressionProgress) {
  const { valid, error: validationError } = validateFile(file)
  if (!valid) return { url: null, path: null, error: new Error(validationError), compression: null }

  // Compress
  const { file: compressed, savedPercent } = await compressImage(file, onCompressionProgress)

  if (isCloudinaryConfigured()) {
    const publicId = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}`
    const formData = new FormData()
    formData.append('file', compressed)
    formData.append('upload_preset', uploadPreset)
    formData.append('folder', `memoria/${userId}`)
    formData.append('public_id', publicId)

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData }
      )
      const data = await response.json()
      if (!response.ok || data.error) {
        return {
          url: null, path: null,
          error: new Error(data.error?.message || 'Cloudinary upload failed.'),
          compression: { savedPercent },
        }
      }
      return { url: data.secure_url, path: data.public_id, error: null, compression: { savedPercent } }
    } catch (err) {
      return {
        url: null, path: null,
        error: err instanceof Error ? err : new Error('Cloudinary upload failed.'),
        compression: { savedPercent },
      }
    }
  }

  // Supabase Storage
  const ext = file.name.split('.').pop()
  const filename = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filename, compressed, { contentType: compressed.type, upsert: false })

  if (error) return { url: null, path: null, error, compression: { savedPercent } }

  const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path)
  return { url: urlData.publicUrl, path: data.path, error: null, compression: { savedPercent } }
}

/**
 * Delete a file from Supabase Storage.
 */
export async function deleteStorageFile(filePath) {
  if (isCloudinaryConfigured()) {
    return {
      error: new Error(
        'Cloudinary deletion requires a server-side endpoint. Remove it from your Cloudinary dashboard.'
      ),
    }
  }
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([filePath])
  return { error }
}
