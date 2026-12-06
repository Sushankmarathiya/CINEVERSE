import {
  Ban,
  CheckCircle2,
  Dices,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { CinematicImage } from '../components/CinematicImage'
import { useCineverse } from '../context/CineverseContext'

/**
 * Personalized hybrid feed exposing live content-vs-collaborative weight tuning,
 * match rationale breakdowns, and feedback controls to refine recommendations.
 */
export function ForYouPage() {
  const {
    recommendations,
    weights,
    setWeights,
    submitFeedback,
    resetFeedback,
    feedback,
    openMoviePage,
    openTrailer,
    toggleWatchlist,
    isInWatchlist,
    setOnboardingOpen,
    surpriseMe,
  } = useCineverse()

  const handleContentWeightChange = (val: number) => {
    setWeights({
      contentWeight: val,
      collaborativeWeight: 100 - val,
    })
  }

  return (
    <div className="space-y-8 pb-14">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5C5C]">
            <Sparkles className="h-3.5 w-3.5" />
            Hybrid AI Recommendation Engine
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Curated For You
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#A1A1AA]">
            Combining TF-IDF content similarity and collaborative taste clusters. Tune the model balance or give feedback to reshape your feed live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={surpriseMe}
            className="inline-flex items-center gap-2 rounded-full bg-[#E50914] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff1b27]"
          >
            <Dices className="h-3.5 w-3.5" />
            Surprise Me
          </button>
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#11131A] px-4 py-2 text-xs font-medium text-white hover:border-white/30"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Taste Profile
          </button>
          {feedback.length > 0 && (
            <button
              type="button"
              onClick={resetFeedback}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#11131A] px-4 py-2 text-xs text-[#A1A1AA] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Feedback ({feedback.length})
            </button>
          )}
        </div>
      </div>

      {/* Configurable Hybrid Weights Control */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Hybrid Model Weighting
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Adjust how strongly your personal metadata preferences vs. similar-viewer taste drive rankings.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="rounded-full bg-white/5 px-3 py-1 text-white">
              Content-Based: {weights.contentWeight}%
            </span>
            <span className="rounded-full bg-[#E50914]/15 px-3 py-1 text-[#FF5C5C]">
              Collaborative: {weights.collaborativeWeight}%
            </span>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-[11px] text-[#A1A1AA]">100% Collab</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={weights.contentWeight}
            onChange={(e) => handleContentWeightChange(Number(e.target.value))}
            className="flex-1 accent-[#E50914]"
          />
          <span className="text-[11px] text-[#A1A1AA]">100% Content</span>
        </div>
      </div>

      {/* Why We Recommend This Detailed Feed */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Why We Recommend This
        </h2>

        <div className="grid gap-5 lg:grid-cols-2">
          {recommendations.slice(0, 12).map((rec, index) => {
            const { movie, score, contentScore, collaborativeScore, reason, reasonTags } = rec
            const saved = isInWatchlist(movie.id)

            return (
              <div
                key={movie.id}
                className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[#11131A] p-4 transition hover:border-white/20 sm:flex-row"
              >
                <div
                  onClick={() => openMoviePage(movie.id)}
                  className="relative aspect-[2/3] w-full shrink-0 cursor-pointer overflow-hidden rounded-2xl sm:w-36"
                >
                  <CinematicImage movie={movie} variant="poster" className="h-full w-full" />
                  <span className="absolute left-2 top-2 z-20 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                    #{index + 1}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        onClick={() => openMoviePage(movie.id)}
                        className="cursor-pointer font-display text-lg font-bold text-white hover:text-[#FF5C5C]"
                      >
                        {movie.title}
                      </h3>
                      <span className="rounded-full bg-[#E50914] px-2.5 py-0.5 text-xs font-bold text-white">
                        {score}% Match
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      {movie.releaseYear} · {movie.genres.join(', ')} · ★ {movie.imdbRating}
                    </p>

                    {/* Explanation Box */}
                    <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#08090D]/80 p-3">
                      <p className="text-xs leading-relaxed text-white/90">{reason}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {reasonTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-[#A1A1AA]"
                          >
                            {tag}
                          </span>
                        ))}
                        <span className="ml-auto text-[10px] text-[#A1A1AA]">
                          Content {contentScore}% · Collab {collaborativeScore}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Primary + Smart Feedback Controls */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openTrailer(movie.id)}
                        className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-white/90"
                      >
                        Trailer
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(movie.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          saved
                            ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                            : 'border-white/15 text-white hover:border-white/35'
                        }`}
                      >
                        {saved ? 'Saved' : '+ Watchlist'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openMoviePage(movie.id)}
                        className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-white"
                      >
                        Details
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2">
                      <button
                        type="button"
                        onClick={() => submitFeedback(movie.id, 'more_like_this')}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#D4D4D8] hover:bg-emerald-500/20 hover:text-emerald-300"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        More Like This
                      </button>
                      <button
                        type="button"
                        onClick={() => submitFeedback(movie.id, 'already_watched')}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#D4D4D8] hover:bg-white/10"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Already Watched
                      </button>
                      <button
                        type="button"
                        onClick={() => submitFeedback(movie.id, 'not_interested')}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#A1A1AA] hover:bg-[#E50914]/20 hover:text-[#FF5C5C]"
                      >
                        <Ban className="h-3 w-3" />
                        Not Interested
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          submitFeedback(movie.id, 'less_genre', movie.genres[0])
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#A1A1AA] hover:bg-white/10"
                      >
                        <ThumbsDown className="h-3 w-3" />
                        Less {movie.genres[0]}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
