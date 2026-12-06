import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { ALL_GENRES } from '../data/movies'
import type { GenreType, UserPreferences } from '../types/movie'
import { CinematicImage } from './CinematicImage'

const POPULAR_ACTORS = [
  'Timothée Chalamet',
  'Zendaya',
  'Cillian Murphy',
  'Emma Stone',
  'Ryan Gosling',
  'Amy Adams',
  'Leonardo DiCaprio',
  'Oscar Isaac',
  'Christian Bale',
  'Ana de Armas',
]

const POPULAR_DIRECTORS = [
  'Christopher Nolan',
  'Denis Villeneuve',
  'Bong Joon-ho',
  'Damien Chazelle',
  'Alex Garland',
  'Hayao Miyazaki',
  'Jordan Peele',
  'Celine Song',
]

const LANGUAGES = ['English', 'Korean', 'Japanese', 'German', 'Spanish', 'French']

/**
 * 4-step taste calibration wizard collecting genre, talent, format, and anchor-title
 * preferences to seed the hybrid recommendation engine.
 */
export function OnboardingModal() {
  const {
    catalog,
    onboardingOpen,
    setOnboardingOpen,
    preferences,
    updatePreferences,
    showToast,
    setActivePage,
  } = useCineverse()

  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<UserPreferences>(preferences)

  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item]

  const handleFinish = () => {
    updatePreferences({ ...draft, onboardingCompleted: true })
    setOnboardingOpen(false)
    setStep(0)
    showToast('AI Recommendation Engine calibrated to your taste!')
    setActivePage('for-you')
  }

  return (
    <AnimatePresence>
      {onboardingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOnboardingOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#11131A] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5C5C]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Taste Calibration · Step {step + 1} of 4
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                  {step === 0 && 'Pick Your Favourite Genres'}
                  {step === 1 && 'Favourite Directors & Actors'}
                  {step === 2 && 'Languages & Viewing Format'}
                  {step === 3 && 'Select at least 5 Titles You Enjoy'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="h-1 w-full bg-white/5">
              <div
                className="h-full bg-[#E50914] transition-all duration-300"
                style={{ width: `${((step + 1) / 4) * 100}%` }}
              />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
              {step === 0 && (
                <div className="space-y-4">
                  <p className="text-sm text-[#A1A1AA]">
                    Choose the genres you gravitate toward. Our TF-IDF content engine weights these across your feed.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {ALL_GENRES.map((genre: GenreType) => {
                      const active = draft.favoriteGenres.includes(genre)
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              favoriteGenres: toggleItem(d.favoriteGenres, genre),
                            }))
                          }
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                            active
                              ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                              : 'border-white/10 bg-[#08090D]/60 text-[#A1A1AA] hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span>{genre}</span>
                          {active && <Check className="h-4 w-4 text-[#FF5C5C]" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      Favourite Directors
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_DIRECTORS.map((dir) => {
                        const active = draft.favoriteDirectors.includes(dir)
                        return (
                          <button
                            key={dir}
                            type="button"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                favoriteDirectors: toggleItem(d.favoriteDirectors, dir),
                              }))
                            }
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-[#E50914] bg-[#E50914] text-white'
                                : 'border-white/10 bg-[#08090D]/70 text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {dir}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      Favourite Actors
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_ACTORS.map((actor) => {
                        const active = draft.favoriteActors.includes(actor)
                        return (
                          <button
                            key={actor}
                            type="button"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                favoriteActors: toggleItem(d.favoriteActors, actor),
                              }))
                            }
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-[#E50914] bg-[#E50914] text-white'
                                : 'border-white/10 bg-[#08090D]/70 text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {actor}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      Preferred Languages
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {LANGUAGES.map((lang) => {
                        const active = draft.preferredLanguages.includes(lang)
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                preferredLanguages: toggleItem(d.preferredLanguages, lang),
                              }))
                            }
                            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'border-[#E50914] bg-[#E50914] text-white'
                                : 'border-white/10 bg-[#08090D]/70 text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {lang}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      Preferred Movie Duration
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {(
                        [
                          { id: 'any', label: 'Any Length' },
                          { id: 'short', label: 'Quick (<110m)' },
                          { id: 'medium', label: 'Standard (110-145m)' },
                          { id: 'epic', label: 'Epic (145m+)' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({ ...d, preferredDuration: opt.id }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                            draft.preferredDuration === opt.id
                              ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                              : 'border-white/10 bg-[#08090D]/70 text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      Content Preference
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'all', label: 'Movies & Series' },
                          { id: 'movies', label: 'Movies Only' },
                          { id: 'tv', label: 'TV Series Only' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({ ...d, contentPreference: opt.id }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                            draft.contentPreference === opt.id
                              ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                              : 'border-white/10 bg-[#08090D]/70 text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#A1A1AA]">
                      Select 5 or more titles you already love to anchor your similarity graph.
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        draft.favoriteMovieIds.length >= 5
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#E50914]/15 text-[#FF5C5C]'
                      }`}
                    >
                      {draft.favoriteMovieIds.length} / 5 selected
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                    {catalog.slice(0, 15).map((m) => {
                      const active = draft.favoriteMovieIds.includes(m.id)
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              favoriteMovieIds: toggleItem(d.favoriteMovieIds, m.id),
                            }))
                          }
                          className={`group relative overflow-hidden rounded-xl border text-left transition ${
                            active
                              ? 'border-[#E50914] ring-2 ring-[#E50914]/60'
                              : 'border-white/10 opacity-80 hover:opacity-100'
                          }`}
                        >
                          <div className="aspect-[2/3] w-full">
                            <CinematicImage movie={m} variant="poster" className="h-full w-full" />
                          </div>
                          {active && (
                            <span className="absolute right-1.5 top-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#E50914] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          <p className="truncate bg-[#08090D]/90 px-2 py-1.5 text-[11px] font-medium text-white">
                            {m.title}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-white disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(3, s + 1))}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ff1b27]"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-6 py-2 text-xs font-semibold text-white hover:bg-[#ff1b27]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate My Feed
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
