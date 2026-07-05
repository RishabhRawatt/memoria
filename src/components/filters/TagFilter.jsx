import { useRef } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useTags } from '../../hooks/useTags'

export function TagFilter() {
  const { allTags, activeTags, isTagActive, handleTagToggle, clearTags } = useTags()
  const scrollRef = useRef(null)

  if (allTags.length === 0) return null

  return (
    <div className="flex items-center gap-2 min-w-0">
      {/* Filter icon */}
      <button
        onClick={clearTags}
        className={`flex items-center justify-center w-8 h-8 rounded-full border transition-all flex-shrink-0
          ${activeTags.length > 0
            ? 'bg-white border-white text-black'
            : 'border-[#2a2a2a] text-[#888] hover:border-[#444] hover:text-white'
          }`}
        id="tag-clear-btn"
        title="Clear filters"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
      </button>

      {/* Scrollable tag row */}
      <div
        ref={scrollRef}
        className="flex items-center gap-2 overflow-x-auto hide-scrollbar"
      >
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => handleTagToggle(tag)}
            className={`tag-chip ${isTagActive(tag) ? 'active' : ''}`}
            id={`tag-${tag}`}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  )
}
