import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { HeartHandshake, Sparkles } from 'lucide-react'
import { GenreFilter } from '../components/GenreFilter'
import { MovieCard } from '../components/MovieCard'
import { useCineverse } from '../context/CineverseContext'
import { ALL_MOODS } from '../data/movies'
import type { GenreType, MoodType } from '../types/movie'

/** Mood-driven discovery view allowing users to pair a viewer mood with an optional genre filter. */
export function MoodDiscoveryPage() {
  const { catalog, recommendations } = useCineverse()
  const [selectedMood, setSelectedMood] = useState<MoodType>('Mind-Blowing')
  const [selectedGenre, setSelectedGenre] = useState<GenreType | 'All'>('All')

  const matchById = useMemo(
    () => new Map(recommendations.map((r) => [r.movie.id, r.score])),
    [recommendations]
  )

  const matchingMovies = useMemo(() => {
    return catalog
      .filter((m) => {
        const moodMatch = m.moods.includes(selectedMood)
        const genreMatch = selectedGenre === 'All' || m.genres.includes(selectedGenre)
        return moodMatch && genreMatch
      })
      .sort((a, b) => (matchById.get(b.id) ?? 0) - (matchById.get(a.id) ?? 0))
  }, [catalog, matchById, selectedGenre, selectedMood])

  const activeMoodMeta = ALL_MOODS.find((m) => m.mood === selectedMood)

  return (
    <div className="space-y-8 pb-14">
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5C5C]">
          <HeartHandshake className="h-3.5 w-3.5" />
          Curated Mood Engine
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">
          What Are You in the Mood For?
        </h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Select your current vibe and optionally pair it with a genre (e.g., Mood: Mind-Blowing + Genre: Sci-Fi).
        </p>
      </div>

      {/* Mood Selector Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ALL_MOODS.map((item) => {
          const active = selectedMood === item.mood
          return (
            <motion.button
              key={item.mood}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedMood(item.mood)}
              className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#E50914] bg-[#E50914]/15'
                  : 'border-white/[0.08] bg-[#11131A] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.accent }}
                />
                {active && <Sparkles className="h-3.5 w-3.5 text-[#FF5C5C]" />}
              </div>
              <div className="mt-3">
                <p className="font-display text-sm font-semibold text-white">{item.mood}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#A1A1AA]">
                  {item.tagline}
                </p>
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* Genre Pairing Bar */}
      <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#11131A] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">
            Combine Mood{' '}
            <span className="text-[#FF5C5C]">({selectedMood})</span> with Genre:
          </span>
          <span className="text-[#A1A1AA]">
            {matchingMovies.length} curated matches
          </span>
        </div>
        <GenreFilter selected={selectedGenre} onChange={setSelectedGenre} />
      </div>

      {/* Results */}
      {matchingMovies.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {matchingMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              matchScore={matchById.get(movie.id)}
              reason={`Matches ${selectedMood}${
                selectedGenre !== 'All' ? ` · ${selectedGenre}` : ''
              } — ${activeMoodMeta?.tagline ?? ''}`}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-[#11131A] p-12 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No titles match {selectedMood} + {selectedGenre}
          </p>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Try switching back to "All Genres" to see every {selectedMood.toLowerCase()} pick.
          </p>
          <button
            type="button"
            onClick={() => setSelectedGenre('All')}
            className="mt-4 rounded-full bg-[#E50914] px-5 py-2 text-xs font-semibold text-white"
          >
            Show All {selectedMood} Titles
          </button>
        </div>
      )}
    </div>
  )
}
