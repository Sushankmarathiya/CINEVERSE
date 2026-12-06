import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { CinematicImage } from './CinematicImage'

/**
 * Interactive widescreen trailer preview modal featuring animated backdrop playback,
 * storyboard captions, playback controls, and external YouTube link.
 */
export function TrailerModal() {
  const { catalog, trailerMovieId, openTrailer, openMoviePage } = useCineverse()
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(12)

  const movie = catalog.find((m) => m.id === trailerMovieId)

  useEffect(() => {
    if (!movie || !playing) return
    const timer = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1.5))
    }, 250)
    return () => clearInterval(timer)
  }, [movie, playing])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openTrailer(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openTrailer])

  const youtubeWatchUrl = movie
    ? `https://www.youtube.com/watch?v=${movie.trailerYoutubeId}`
    : '#'

  return (
    <AnimatePresence>
      {movie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openTrailer(null)}
            className="fixed inset-0 bg-black/90 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#08090D] shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#11131A] px-5 py-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5C5C]">
                  Official Trailer Preview
                </p>
                <h3 className="font-display text-base font-semibold text-white">
                  {movie.title} ({movie.releaseYear})
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={youtubeWatchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => openTrailer(null)}
                  aria-label="Close trailer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#A1A1AA] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Widescreen Cinema Preview Stage */}
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <motion.div
                animate={playing ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-full"
              >
                <CinematicImage movie={movie} variant="backdrop" priority className="h-full w-full" />
              </motion.div>

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />

              {/* Center Storyboard Caption */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">
                  {movie.production}
                </p>
                <h4 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {movie.title}
                </h4>
                <p className="mt-3 max-w-xl text-sm italic text-white/80 sm:text-base">
                  "{movie.tagline}"
                </p>
                <p className="mt-4 max-w-lg text-xs leading-relaxed text-[#A1A1AA]">
                  Directed by {movie.director} · Starring{' '}
                  {movie.cast.slice(0, 3).map((c) => c.name).join(', ')}
                </p>
              </div>

              {/* Player Controls Overlay */}
              <div className="absolute inset-x-0 bottom-0 space-y-2.5 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-5 pb-4 pt-10">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-[#E50914] transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E50914] text-white transition hover:bg-[#ff1b27]"
                    >
                      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
                    >
                      {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                    <span className="text-[#A1A1AA]">
                      {playing ? 'Playing Cinematic Preview' : 'Paused'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      openTrailer(null)
                      openMoviePage(movie.id)
                    }}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-medium text-white hover:bg-white/20"
                  >
                    Open Movie Page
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
