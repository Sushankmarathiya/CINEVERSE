import { useMemo, useState } from 'react'
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react'
import { GenreFilter } from '../components/GenreFilter'
import { MovieCard } from '../components/MovieCard'
import { useCineverse } from '../context/CineverseContext'
import type { GenreType, MediaType } from '../types/movie'
import { runAiNaturalSearch } from '../utils/recommendations'

interface DiscoverPageProps {
  lockedMediaType?: MediaType
}

const AI_EXAMPLES = [
  'Recommend movies like Interstellar',
  'Psychological thrillers after 2015',
  'Movies with unexpected endings',
  'Underrated sci-fi movies',
  'Romantic emotional dramas',
]

/**
 * Multi-dimensional catalog explorer combining natural-language AI query parsing,
 * format/genre/language/rating/year/runtime filters, sorting, and pagination.
 */
export function DiscoverPage({ lockedMediaType }: DiscoverPageProps) {
  const { catalog, searchQuery, setSearchQuery, recommendations } = useCineverse()

  const [mediaFilterState, setMediaFilter] = useState<'all' | MediaType>(
    lockedMediaType ?? 'all'
  )
  const mediaFilter = lockedMediaType ?? mediaFilterState
  const [genre, setGenre] = useState<GenreType | 'All'>('All')
  const [language, setLanguage] = useState<string>('All')
  const [minRating, setMinRating] = useState<number>(0)
  const [yearFrom, setYearFrom] = useState<number>(1995)
  const [maxRuntime, setMaxRuntime] = useState<number>(210)
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'newest' | 'popularity'>(
    'popularity'
  )
  const [page, setPage] = useState<number>(1)
  const [showFilters, setShowFilters] = useState<boolean>(true)

  const languages = useMemo(
    () => ['All', ...Array.from(new Set(catalog.map((m) => m.language)))],
    [catalog]
  )

  const matchById = useMemo(
    () => new Map(recommendations.map((r) => [r.movie.id, r.score])),
    [recommendations]
  )

  const aiResult = useMemo(
    () => runAiNaturalSearch(searchQuery, catalog),
    [searchQuery, catalog]
  )

  const filteredMovies = useMemo(() => {
    const base = searchQuery.trim() ? aiResult.movies : catalog

    const list = base.filter((m) => {
      if (mediaFilter !== 'all' && m.mediaType !== mediaFilter) return false
      if (genre !== 'All' && !m.genres.includes(genre)) return false
      if (language !== 'All' && m.language !== language) return false
      if (m.imdbRating < minRating) return false
      if (m.releaseYear < yearFrom) return false
      if (m.runtime > maxRuntime) return false
      return true
    })

    if (searchQuery.trim() && sortBy === 'relevance') {
      return list
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.imdbRating - a.imdbRating
      if (sortBy === 'newest') return b.releaseYear - a.releaseYear
      if (sortBy === 'popularity') return b.popularity - a.popularity
      return (matchById.get(b.id) ?? 0) - (matchById.get(a.id) ?? 0)
    })
  }, [
    aiResult.movies,
    catalog,
    genre,
    language,
    matchById,
    maxRuntime,
    mediaFilter,
    minRating,
    searchQuery,
    sortBy,
    yearFrom,
  ])

  const pageSize = 12
  const totalPages = Math.max(1, Math.ceil(filteredMovies.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const visibleMovies = filteredMovies.slice((safePage - 1) * pageSize, safePage * pageSize)

  const resetFilters = () => {
    setSearchQuery('')
    if (!lockedMediaType) setMediaFilter('all')
    setGenre('All')
    setLanguage('All')
    setMinRating(0)
    setYearFrom(1995)
    setMaxRuntime(210)
    setSortBy('popularity')
    setPage(1)
  }

  const pageTitle =
    lockedMediaType === 'movie'
      ? 'Explore Movies'
      : lockedMediaType === 'tv'
        ? 'Explore TV Series'
        : 'Discover Cinema'

  return (
    <div className="space-y-6 pb-14">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5C5C]">
            Intelligent Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">{pageTitle}</h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Search by title, combine multi-dimensional filters, or query in natural language.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#11131A] px-4 py-2 text-xs font-medium text-white hover:border-white/25"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#11131A] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* AI Natural Language Prompt Chips */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5C5C]">
            <Sparkles className="h-3.5 w-3.5" />
            Try AI Search:
          </span>
          {AI_EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setSearchQuery(example)
                setSortBy('relevance')
                setPage(1)
              }}
              className="rounded-full border border-white/10 bg-[#08090D] px-3 py-1 text-xs text-[#D4D4D8] transition hover:border-[#E50914]/60 hover:text-white"
            >
              "{example}"
            </button>
          ))}
        </div>

        {searchQuery.trim() && aiResult.interpretation.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/5 pt-3 text-xs">
            <span className="text-[#A1A1AA]">AI Query Signals:</span>
            {aiResult.interpretation.map((sig) => (
              <span
                key={sig}
                className="rounded-full bg-[#E50914]/15 px-2.5 py-0.5 font-medium text-[#FF5C5C]"
              >
                {sig}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Genre Pills */}
      <GenreFilter
        selected={genre}
        onChange={(g) => {
          setGenre(g)
          setPage(1)
        }}
      />

      {/* Filter Panel */}
      {showFilters && (
        <div className="grid gap-4 rounded-2xl border border-white/[0.08] bg-[#11131A] p-4 sm:grid-cols-2 lg:grid-cols-5">
          {!lockedMediaType && (
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                Format
              </label>
              <select
                value={mediaFilter}
                onChange={(e) => {
                  setMediaFilter(e.target.value as 'all' | MediaType)
                  setPage(1)
                }}
                className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-xs text-white outline-none focus:border-[#E50914]"
              >
                <option value="all">Movies & TV</option>
                <option value="movie">Movies Only</option>
                <option value="tv">TV Shows Only</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value)
                setPage(1)
              }}
              className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-xs text-white outline-none focus:border-[#E50914]"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              Min Rating: {minRating.toFixed(1)}+
            </label>
            <input
              type="range"
              min={0}
              max={9}
              step={0.5}
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value))
                setPage(1)
              }}
              className="mt-2 w-full accent-[#E50914]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              Released ≥ {yearFrom}
            </label>
            <input
              type="range"
              min={1995}
              max={2024}
              step={1}
              value={yearFrom}
              onChange={(e) => {
                setYearFrom(Number(e.target.value))
                setPage(1)
              }}
              className="mt-2 w-full accent-[#E50914]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'relevance' | 'rating' | 'newest' | 'popularity'
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-xs text-white outline-none focus:border-[#E50914]"
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
              <option value="relevance">AI Match Score</option>
            </select>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <span>
          Showing <strong className="text-white">{visibleMovies.length}</strong> of{' '}
          <strong className="text-white">{filteredMovies.length}</strong> titles
        </span>
        <span>
          Max runtime: {maxRuntime}m
          <input
            type="range"
            min={45}
            max={210}
            step={5}
            value={maxRuntime}
            onChange={(e) => setMaxRuntime(Number(e.target.value))}
            className="ml-2 w-24 align-middle accent-[#E50914]"
          />
        </span>
      </div>

      {/* Responsive Movie Grid */}
      {visibleMovies.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {visibleMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              matchScore={matchById.get(movie.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#11131A] py-16 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No matching titles found
          </p>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Try widening your year, rating, or genre filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-full bg-[#E50914] px-5 py-2 text-xs font-semibold text-white"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPage(p)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                p === safePage
                  ? 'bg-[#E50914] text-white'
                  : 'border border-white/10 bg-[#11131A] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
