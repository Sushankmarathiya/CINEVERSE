import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, Check, Clock, Info, Play, Sparkles, Star } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { CinematicImage } from './CinematicImage'

/**
 * Full-bleed featured hero banner cycling through the user's top 4 AI-matched titles
 * with trailer, watchlist, and quick-info actions.
 */
export function HeroSection() {
  const {
    recommendations,
    openTrailer,
    openMoviePage,
    toggleWatchlist,
    isInWatchlist,
  } = useCineverse()

  const featuredList = recommendations.slice(0, 4)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (featuredList.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredList.length)
    }, 8500)
    return () => clearInterval(timer)
  }, [featuredList.length])

  const current = featuredList[activeIndex % Math.max(1, featuredList.length)]
  if (!current) return null

  const { movie, score, reason } = current
  const saved = isInWatchlist(movie.id)

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11131A]">
      <div className="relative min-h-[460px] sm:min-h-[520px] lg:min-h-[560px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <CinematicImage movie={movie} variant="backdrop" priority className="h-full w-full" />
            {/* Cinematic editorial scrims */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/30 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Hero Foreground */}
        <div className="relative z-20 flex h-full min-h-[460px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10 lg:min-h-[560px] lg:p-14">
          <motion.div
            key={`meta-${movie.id}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-2xl"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-3 py-1 text-white">
                <Sparkles className="h-3.5 w-3.5" />
                {score}% AI Match
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-white backdrop-blur-md">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {movie.imdbRating.toFixed(1)} IMDb
              </span>
              <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[#E4E4E7] backdrop-blur-md">
                {movie.releaseYear}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[#E4E4E7] backdrop-blur-md">
                <Clock className="h-3 w-3" />
                {movie.mediaType === 'tv'
                  ? `${movie.seasons ?? 1} Seasons · ${movie.runtime}m/ep`
                  : `${movie.runtime} min`}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {movie.title}
            </h1>

            <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-[#FF5C5C]">
              {movie.genres.join(' · ')}
            </p>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
              {movie.overview}
            </p>

            <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#11131A]/75 px-3 py-1.5 text-xs text-[#A1A1AA] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF5C5C]" />
              <span>{reason}</span>
            </p>

            {/* Hero Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openTrailer(movie.id)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E50914] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ff1b27]"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Trailer
              </button>

              <button
                type="button"
                onClick={() => openMoviePage(movie.id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Info className="h-4 w-4" />
                More Info
              </button>

              <button
                type="button"
                onClick={() => toggleWatchlist(movie.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold backdrop-blur-md transition ${
                  saved
                    ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                    : 'border-white/20 bg-black/50 text-white hover:border-white/40'
                }`}
              >
                {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
            </div>
          </motion.div>

          {/* Carousel Dots */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {featuredList.map((entry, idx) => (
                <button
                  key={entry.movie.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Feature ${entry.movie.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-8 bg-[#E50914]' : 'w-3 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
            <span className="hidden text-xs text-[#A1A1AA] sm:inline">
              Directed by {movie.director}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
