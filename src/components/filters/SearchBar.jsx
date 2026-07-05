import { useRef } from 'react'
import { Search, X } from 'lucide-react'
import { useGalleryStore } from '../../store/galleryStore'

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useGalleryStore()
  const inputRef = useRef(null)

  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555] pointer-events-none" />
      <input
        ref={inputRef}
        id="gallery-search"
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search memories…"
        className="input-clean pl-9 pr-8 h-9 text-sm"
      />
      {searchQuery && (
        <button
          onClick={() => { setSearchQuery(''); inputRef.current?.focus() }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
          id="search-clear-btn"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
