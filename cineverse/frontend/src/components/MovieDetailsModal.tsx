import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Clock,
  GitCompareArrows,
  Play,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { CinematicImage } from './CinematicImage'

/** Quick-view modal presenting AI match rationale, cast, rating/like controls, and trailer launch. */
export function MovieDetailsModal() {
  const {
    catalog,
    recommendations,
    quickModalMovieId,
    openQuickModal,
    openMoviePage,
    openTrailer,
    toggleWatchlist,
    isInWatchlist,
    markAsWatched,
    isWatched,
    ratings,
    rateMovie,
    likes,
    toggleLike,
    addToCompare,
  } = useCineverse()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openQuickModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openQuickModal])

  const movie = catalog.find((m) => m.id === quickModalMovieId)
  const rec = recommendations.find((r) => r.movie.id === quickModalMovieId)

  return (
    <AnimatePresence>
      {movie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openQuickModal(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#11131A] shadow-2xl no-scrollbar"
          >
            {/* Backdrop Header */}
            <div className="relative h-64 sm:h-80">
              <CinematicImage movie={movie} variant="backdrop" priority className="h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-[#11131A]/45 to-transparent" />
              <button
                type="button"
                onClick={() => openQuickModal(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute inset-x-6 bottom-5 z-20 flex items-end justify-between gap-4">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium">
                    {rec && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-2.5 py-0.5 text-white">
                        <Sparkles className="h-3 w-3" />
                        {rec.score}% Match
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-white">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {movie.imdbRating.toFixed(1)}
                    </span>
                    <span className="rounded-full bg-black/65 px-2.5 py-0.5 text-[#E4E4E7]">
                      {movie.releaseYear}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[#E4E4E7]">
                      <Clock className="h-3 w-3" />
                      {movie.mediaType === 'tv' ? `${movie.seasons ?? 1} Seasons` : `${movie.runtime}m`}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {movie.title}
                  </h2>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openTrailer(movie.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff1b27]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Trailer
                </button>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(movie.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                    isInWatchlist(movie.id)
                      ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                      : 'border-white/15 bg-white/5 text-white hover:border-white/35'
                  }`}
                >
                  {isInWatchlist(movie.id) ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  {isInWatchlist(movie.id) ? 'Saved' : 'Watchlist'}
                </button>
                <button
                  type="button"
                  onClick={() => markAsWatched(movie.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                    isWatched(movie.id)
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 bg-white/5 text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {isWatched(movie.id) ? 'Watched' : 'Mark Watched'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openQuickModal(null)
                    addToCompare(movie.id)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-[#A1A1AA] transition hover:text-white"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  Compare
                </button>
                <button
                  type="button"
                  onClick={() => openMoviePage(movie.id)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  Full Details
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {rec && (
                <div className="rounded-2xl border border-[#E50914]/25 bg-[#E50914]/[0.08] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5C5C]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Why We Recommend This
                  </p>
                  <p className="mt-1 text-sm text-white/90">{rec.reason}</p>
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#D4D4D8]">{movie.overview}</p>

              <div className="grid gap-4 rounded-2xl border border-white/[0.08] bg-[#08090D]/60 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#A1A1AA]">Director</p>
                  <p className="mt-0.5 text-sm font-medium text-white">{movie.director}</p>
                </div>
                <div>
                  <p className="text-xs text-[#A1A1AA]">Genres & Language</p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    {movie.genres.join(', ')} · {movie.language}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#A1A1AA]">Starring</p>
                  <p className="mt-0.5 text-sm text-white/90">
                    {movie.cast.map((c) => c.name).join(' · ')}
                  </p>
                </div>
              </div>

              {/* Quick Rating & Like */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#A1A1AA]">Your rating:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => rateMovie(movie.id, star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 transition hover:scale-110"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            (ratings[movie.id] ?? 0) >= star
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[#A1A1AA]/40'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLike(movie.id, 'like')}
                    className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs transition ${
                      likes[movie.id] === 'like'
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/10 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Like
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLike(movie.id, 'dislike')}
                    className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs transition ${
                      likes[movie.id] === 'dislike'
                        ? 'border-[#E50914] bg-[#E50914]/15 text-[#FF5C5C]'
                        : 'border-white/10 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Dislike
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
