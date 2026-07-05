// App-wide constants
export const BUCKET_NAME = 'memoria-photos'

export const MAX_FILE_SIZE_MB = Number(import.meta.env.VITE_MAX_UPLOAD_SIZE_MB) || 10
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

export const ROUTES = {
  LOGIN: '/login',
  GALLERY: '/',
  PHOTO_DETAIL: '/photo/:id',
}

export const SORT_OPTIONS = [
  { label: 'Newest First', value: 'uploaded_at_desc' },
  { label: 'Oldest First', value: 'uploaded_at_asc' },
  { label: 'A–Z', value: 'title_asc' },
]
