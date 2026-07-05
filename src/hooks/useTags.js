import { useGalleryStore } from '../store/galleryStore'
import { normalizeTag, removeTag } from '../utils/tagHelpers'

/**
 * Hook for tag filter management, wired to the Zustand store.
 */
export function useTags() {
  const { activeTags, toggleTag, clearTags, allTags } = useGalleryStore()

  const isTagActive = (tag) => activeTags.includes(normalizeTag(tag))

  const handleTagToggle = (tag) => toggleTag(normalizeTag(tag))

  return {
    allTags: allTags(),
    activeTags,
    isTagActive,
    handleTagToggle,
    clearTags,
  }
}
