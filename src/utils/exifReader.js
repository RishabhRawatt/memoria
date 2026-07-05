import exifr from 'exifr'

/**
 * Extract date + location from a photo's EXIF metadata.
 * Returns { taken_at: 'YYYY-MM-DD', location: 'City, Country' } or null fields.
 */
export async function extractExif(file) {
  try {
    const exif = await exifr.parse(file, {
      pick: ['DateTimeOriginal', 'GPSLatitude', 'GPSLongitude'],
    })
    if (!exif) return {}

    const result = {}

    // ── Date ──────────────────────────────────────────────
    if (exif.DateTimeOriginal instanceof Date) {
      result.taken_at = exif.DateTimeOriginal.toISOString().split('T')[0]
    }

    // ── GPS → reverse geocode (OpenStreetMap Nominatim) ───
    if (exif.GPSLatitude != null && exif.GPSLongitude != null) {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${exif.GPSLatitude}&lon=${exif.GPSLongitude}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        )
        if (res.ok) {
          const geo = await res.json()
          const { city, town, village, suburb, state, country } = geo?.address || {}
          const place = city || town || village || suburb
          result.location = [place, state, country].filter(Boolean).join(', ')
        }
      } catch {
        // Geocoding failed silently — no location auto-fill
      }
    }

    return result
  } catch {
    return {}
  }
}
