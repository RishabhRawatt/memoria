import { create } from 'zustand'

export const useGalleryStore = create((set, get) => ({
  // ── Photos ──────────────────────────────────────────────────────────
  photos: [],
  isLoading: false,
  error: null,

  setPhotos: (photos) => set({ photos }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addPhoto: (photo) => set((state) => ({ photos: [photo, ...state.photos] })),

  updatePhotoInStore: (id, updates) =>
    set((state) => ({
      photos: state.photos.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),

  removePhoto: (id) =>
    set((state) => ({ photos: state.photos.filter((p) => p.id !== id) })),

  // ── Filters ─────────────────────────────────────────────────────────
  activeTags: [],       // string[]
  searchQuery: '',
  showFavoritesOnly: false,

  setSearchQuery: (q) => set({ searchQuery: q }),
  toggleTag: (tag) =>
    set((state) => ({
      activeTags: state.activeTags.includes(tag)
        ? state.activeTags.filter((t) => t !== tag)
        : [...state.activeTags, tag],
    })),
  clearTags: () => set({ activeTags: [] }),
  toggleFavorites: () => set((state) => ({ showFavoritesOnly: !state.showFavoritesOnly })),

  // ── Derived: filtered photos (computed, not stored) ──────────────────
  // Call get().filteredPhotos() anywhere
  filteredPhotos: () => {
    const { photos, activeTags, searchQuery, showFavoritesOnly } = get()
    let result = [...photos]

    if (showFavoritesOnly) {
      result = result.filter((p) => p.is_favorite)
    }
    if (activeTags.length > 0) {
      result = result.filter((p) =>
        p.tags && activeTags.every((tag) => p.tags.includes(tag))
      )
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          (p.notes && p.notes.toLowerCase().includes(q)) ||
          (p.title && p.title.toLowerCase().includes(q)) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(q))) ||
          (p.location && p.location.toLowerCase().includes(q))
      )
    }
    return result
  },

  // ── All unique tags (derived, not stored) ────────────────────────────
  allTags: () => {
    const { photos } = get()
    const tagSet = new Set()
    photos.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet).sort()
  },
}))
