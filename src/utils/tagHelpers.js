/**
 * Normalize a raw tag string: lowercase, trim whitespace.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeTag(raw) {
  return raw.trim().toLowerCase().replace(/\s+/g, '-')
}

/**
 * Parse a comma-or-space-separated string into a tags array.
 * @param {string} input
 * @returns {string[]}
 */
export function parseTags(input) {
  if (!input) return []
  return input
    .split(/[,\s]+/)
    .map(normalizeTag)
    .filter(Boolean)
}

/**
 * Merge two tag arrays while preserving uniqueness.
 * @param {string[]} existing
 * @param {string[]} incoming
 * @returns {string[]}
 */
export function mergeTags(existing = [], incoming = []) {
  const set = new Set([...existing, ...incoming.map(normalizeTag)])
  return Array.from(set)
}

/**
 * Remove a tag from an array.
 * @param {string[]} tags
 * @param {string} tagToRemove
 * @returns {string[]}
 */
export function removeTag(tags = [], tagToRemove) {
  return tags.filter((t) => t !== tagToRemove)
}

/**
 * Assign a deterministic color class to a tag string.
 * @param {string} tag
 * @returns {string} Tailwind color class pair (bg/text)
 */
const TAG_COLORS = [
  'bg-violet-900/40 text-violet-300 border-violet-700/40',
  'bg-rose-900/40 text-rose-300 border-rose-700/40',
  'bg-blue-900/40 text-blue-300 border-blue-700/40',
  'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
  'bg-amber-900/40 text-amber-300 border-amber-700/40',
  'bg-pink-900/40 text-pink-300 border-pink-700/40',
  'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
]

export function tagColor(tag) {
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash)
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length]
}
