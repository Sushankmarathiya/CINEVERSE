import { motion } from 'framer-motion'
import { Bookmark, Check, Info, Play, Star } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import type { Movie } from '../types/movie'
import { CinematicImage } from './CinematicImage'

interface MovieCardProps {
  movie: Movie
  matchScore?: number
  reason?: string
  compact?: boolean
}

/**
 * Interactive poster card with IMDb rating, AI match badge, and hover action controls
 * (trailer preview, watchlist toggle, and quick-details modal).
 */
export function MovieCard({ movie, matchScore, reason, compact = false }: MovieCardProps) {
  const { isInWatchlist, toggleWatchlist, openMoviePage, openQuickModal, openTrailer } =
    useCineverse()

  const saved = isInWatchlist(movie.id)

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131A] transition-colors hover:border-white/20 ${
        compact ? 'w-[170px] sm:w-[195px]' : 'w-full'
      }`}
    >
      {/* Poster Container */}
      <div
        onClick={() => openMoviePage(movie.id)}
        className="relative aspect-[2/3] w-full cursor-pointer overflow-hidden"
      >
        <CinematicImage
          movie={movie}
          variant="poster"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-20 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {movie.imdbRating.toFixed(1)}
          </span>
          {typeof matchScore === 'number' && (
            <span className="rounded-full bg-[#E50914]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              {matchScore}% Match
            </span>
          )}
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-[#08090D] via-[#08090D]/55 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                openTrailer(movie.id)
              }}
              title="Watch Trailer"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E50914] text-white transition hover:bg-[#ff1b27]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                toggleWatchlist(movie.id)
              }}
              title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                saved
                  ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                  : 'border-white/25 bg-black/60 text-white hover:border-white'
              }`}
            >
              {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                openQuickModal(movie.id)
              }}
              title="Quick Details"
              className="ml-auto flex h-8 items-center gap-1 rounded-full border border-white/25 bg-black/60 px-2.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/15"
            >
              <Info className="h-3 w-3" />
              Quick
            </button>
          </div>
        </div>
      </div>

      {/* Metadata Footer */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3
            onClick={() => openMoviePage(movie.id)}
            className="cursor-pointer truncate font-display text-sm font-semibold text-white transition group-hover:text-[#FF5C5C]"
          >
            {movie.title}
          </h3>
          <div className="mt-1 flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>{movie.releaseYear}</span>
            <span className="truncate pl-2">{movie.genres[0]}</span>
          </div>
        </div>

        {reason && (
          <p className="mt-2 line-clamp-2 border-t border-white/5 pt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
            {reason}
          </p>
        )}
      </div>
    </motion.div>
  )
}
