import { useEffect, useRef, useState } from 'react'
import { Search, Sparkles, X, ArrowRight } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { CinematicImage } from './CinematicImage'

/**
 * Global search input with instant dropdown title matching and direct handoff
 * to natural-language AI discovery on submission.
 */
export function SearchBar({ className = '' }: { className?: string }) {
  const { catalog, searchQuery, setSearchQuery, setActivePage, openMoviePage } = useCineverse()
  const [focused, setFocused] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const trimmed = searchQuery.trim().toLowerCase()
  const quickMatches = trimmed
    ? catalog
        .filter(
          (m) =>
            m.title.toLowerCase().includes(trimmed) ||
            m.director.toLowerCase().includes(trimmed) ||
            m.genres.some((g) => g.toLowerCase().includes(trimmed)) ||
            m.cast.some((c) => c.name.toLowerCase().includes(trimmed))
        )
        .slice(0, 5)
    : []

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFocused(false)
    setActivePage('discover')
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#A1A1AA]" />
        <input
          type="text"
          value={searchQuery}
          onFocus={() => setFocused(true)}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search titles, directors, or ask AI (e.g. like Interstellar)..."
          className="h-10 w-full rounded-full border border-white/10 bg-[#11131A]/90 pl-10 pr-20 text-sm text-white placeholder-[#A1A1AA]/70 outline-none transition focus:border-[#E50914]/70 focus:bg-[#151822]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-10 rounded-full p-1 text-[#A1A1AA] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="submit"
          title="AI Search in Discover"
          className="absolute right-1.5 flex h-7 items-center gap-1 rounded-full bg-[#E50914]/15 px-2.5 text-xs font-medium text-[#FF5C5C] transition hover:bg-[#E50914] hover:text-white"
        >
          <Sparkles className="h-3 w-3" />
          <span className="hidden sm:inline">AI</span>
        </button>
      </form>

      {focused && trimmed.length > 0 && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#11131A]/95 shadow-2xl backdrop-blur-xl">
          {quickMatches.length > 0 ? (
            <div className="divide-y divide-white/5">
              {quickMatches.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setFocused(false)
                    openMoviePage(m.id)
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-white/5"
                >
                  <CinematicImage
                    movie={m}
                    variant="poster"
                    className="h-12 w-8 shrink-0 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{m.title}</p>
                    <p className="truncate text-xs text-[#A1A1AA]">
                      {m.releaseYear} · {m.genres.slice(0, 2).join(', ')} · ★ {m.imdbRating}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-4 py-3 text-xs text-[#A1A1AA]">
              No direct title match — try AI natural-language discovery for "{searchQuery}".
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setFocused(false)
              setActivePage('discover')
            }}
            className="flex w-full items-center justify-between border-t border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-[#FF5C5C] transition hover:bg-white/[0.06]"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Run AI Discovery for "{searchQuery}"
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
