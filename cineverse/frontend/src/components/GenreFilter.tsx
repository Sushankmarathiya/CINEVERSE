import { ALL_GENRES } from '../data/movies'
import type { GenreType } from '../types/movie'

interface GenreFilterProps {
  selected: GenreType | 'All'
  onChange: (genre: GenreType | 'All') => void
  genres?: GenreType[]
}

/** Horizontally scrollable pill selector for filtering views by genre. */
export function GenreFilter({
  selected,
  onChange,
  genres = ALL_GENRES,
}: GenreFilterProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
      <button
        type="button"
        onClick={() => onChange('All')}
        className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
          selected === 'All'
            ? 'bg-[#E50914] text-white'
            : 'border border-white/10 bg-[#11131A] text-[#A1A1AA] hover:border-white/25 hover:text-white'
        }`}
      >
        All Genres
      </button>
      {genres.map((genre) => {
        const active = selected === genre
        return (
          <button
            key={genre}
            type="button"
            onClick={() => onChange(genre)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              active
                ? 'bg-[#E50914] text-white'
                : 'border border-white/10 bg-[#11131A] text-[#A1A1AA] hover:border-white/25 hover:text-white'
            }`}
          >
            {genre}
          </button>
        )
      })}
    </div>
  )
}
