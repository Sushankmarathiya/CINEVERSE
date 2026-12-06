import { AnimatePresence, motion } from 'framer-motion'
import { GitCompareArrows, Star, X } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { CinematicImage } from './CinematicImage'

/** Side-by-side comparison modal letting users contrast two catalog titles across key metrics. */
export function CompareModal() {
  const {
    catalog,
    compareOpen,
    setCompareOpen,
    compareMovieIds,
    setCompareSlot,
    openMoviePage,
  } = useCineverse()

  const left = catalog.find((m) => m.id === compareMovieIds[0]) ?? catalog[0]
  const right = catalog.find((m) => m.id === compareMovieIds[1]) ?? catalog[1]

  const rows = [
    { label: 'IMDb Rating', left: `★ ${left.imdbRating.toFixed(1)}`, right: `★ ${right.imdbRating.toFixed(1)}` },
    { label: 'Release Year', left: String(left.releaseYear), right: String(right.releaseYear) },
    {
      label: 'Runtime',
      left: left.mediaType === 'tv' ? `${left.seasons ?? 1} Seasons (${left.runtime}m/ep)` : `${left.runtime} min`,
      right: right.mediaType === 'tv' ? `${right.seasons ?? 1} Seasons (${right.runtime}m/ep)` : `${right.runtime} min`,
    },
    { label: 'Genres', left: left.genres.join(', '), right: right.genres.join(', ') },
    { label: 'Popularity Score', left: `${left.popularity}/100`, right: `${right.popularity}/100` },
    { label: 'Director / Creator', left: left.director, right: right.director },
    { label: 'Language', left: left.language, right: right.language },
    { label: 'Key Cast', left: left.cast.slice(0, 3).map((c) => c.name).join(', '), right: right.cast.slice(0, 3).map((c) => c.name).join(', ') },
  ]

  return (
    <AnimatePresence>
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCompareOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-[#11131A] p-6 shadow-2xl no-scrollbar"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCompareArrows className="h-5 w-5 text-[#FF5C5C]" />
                <h2 className="font-display text-xl font-bold text-white">
                  Title Comparison
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selectors */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {([0, 1] as const).map((slot) => {
                const current = slot === 0 ? left : right
                return (
                  <div
                    key={slot}
                    className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#08090D]/70 p-3.5"
                  >
                    <CinematicImage
                      movie={current}
                      variant="poster"
                      className="h-20 w-14 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <select
                        value={current.id}
                        onChange={(e) => setCompareSlot(slot, e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#11131A] px-2.5 py-1.5 text-sm font-semibold text-white outline-none focus:border-[#E50914]"
                      >
                        {catalog.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title} ({m.releaseYear})
                          </option>
                        ))}
                      </select>
                      <div className="mt-2 flex items-center justify-between text-xs text-[#A1A1AA]">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {current.imdbRating}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCompareOpen(false)
                            openMoviePage(current.id)
                          }}
                          className="text-[#FF5C5C] hover:underline"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Comparison Table */}
            <div className="mt-6 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08090D]/50">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-2 px-4 py-3 text-xs sm:grid-cols-3 sm:items-center sm:text-sm"
                >
                  <span className="font-medium text-[#A1A1AA]">{row.label}</span>
                  <span className="text-white">{row.left}</span>
                  <span className="text-white">{row.right}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
