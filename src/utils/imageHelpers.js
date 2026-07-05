/**
 * Generate a simple thumbnail URL from a Supabase or Cloudinary storage URL.
 * For Supabase, you can add transform query params (Supabase Image Transformations).
 * For Cloudinary, modify the URL path.
 * @param {string} url  — original storage URL
 * @param {number} width  — desired width
 * @returns {string}
 */
export function getThumbnailUrl(url, width = 600) {
  if (!url) return ''

  // Cloudinary: inject w_<width>,c_fill into path
  if (url.includes('cloudinary.com')) {
    return url.replace('/upload/', `/upload/w_${width},c_fill,q_auto,f_auto/`)
  }

  // Supabase Image Transformations (if enabled on your project)
  if (url.includes('supabase')) {
    return `${url}?width=${width}&quality=80`
  }

  return url
}

/**
 * Return an aspect-ratio style from a Photo object (if dimensions stored).
 * Falls back to a sensible default.
 * @param {Object} photo
 * @returns {string}
 */
export function aspectRatioStyle(photo) {
  if (photo?.width && photo?.height) {
    return `${photo.width} / ${photo.height}`
  }
  return 'auto'
}

/**
 * Determine if a URL is an image by its extension.
 * @param {string} url
 * @returns {boolean}
 */
export function isImageUrl(url) {
  return /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url)
}
