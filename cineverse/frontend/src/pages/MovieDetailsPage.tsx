import { useState } from 'react'
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  FolderPlus,
  GitCompareArrows,
  Globe,
  Play,
  Share2,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { CinematicImage } from '../components/CinematicImage'
import { MovieCarousel } from '../components/MovieCarousel'
import { useCineverse } from '../context/CineverseContext'
import { getSimilarMovies } from '../utils/recommendations'

/**
 * Full title details page featuring backdrop hero, watchlist/collection actions,
 * AI match breakdown, cast grid, similar titles carousel, and community reviews.
 */
export function MovieDetailsPage() {
  const {
    catalog,
    selectedMovieId,
    setActivePage,
    openTrailer,
    toggleWatchlist,
    isInWatchlist,
    markAsWatched,
    isWatched,
    ratings,
    rateMovie,
    likes,
    toggleLike,
    collections,
    toggleMovieInCollection,
    recommendations,
    addReview,
    addToCompare,
    showToast,
  } = useCineverse()

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false)

  const movie = catalog.find((m) => m.id === selectedMovieId) ?? catalog[0]
  const rec = recommendations.find((r) => r.movie.id === movie.id)
  const similar = getSimilarMovies(movie, catalog, 8).map((m) => ({ movie: m }))

  const saved = isInWatchlist(movie.id)
  const watched = isWatched(movie.id)
  const userRating = ratings[movie.id] ?? 0
  const userLike = likes[movie.id]

  const handleShare = () => {
    const shareText = `Check out "${movie.title}" (${movie.releaseYear}) on CINEVERSE — IMDb ${movie.imdbRating}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {})
    }
    showToast(`Copied share link for "${movie.title}"`)
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewText.trim()) return
    addReview(movie.id, reviewRating, reviewText)
    setReviewText('')
  }

  return (
    <div className="space-y-10 pb-14">
      <button
        type="button"
        onClick={() => setActivePage('home')}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#11131A] px-4 py-2 text-xs font-medium text-[#A1A1AA] transition hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Browse
      </button>

      {/* Cinematic Backdrop Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11131A]">
        <div className="relative min-h-[420px] sm:min-h-[480px]">
          <CinematicImage movie={movie} variant="backdrop" priority className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/80 to-[#08090D]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-transparent" />

          <div className="relative z-10 flex flex-col gap-8 p-6 sm:p-10 lg:flex-row lg:items-end">
            {/* Poster */}
            <div className="w-40 shrink-0 overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:w-52">
              <div className="aspect-[2/3]">
                <CinematicImage movie={movie} variant="poster" priority className="h-full w-full" />
              </div>
            </div>

            {/* Metadata & Actions */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                {rec && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-3 py-1 text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                    {rec.score}% Match
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {movie.imdbRating.toFixed(1)} IMDb
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[#E4E4E7]">
                  <Calendar className="h-3 w-3" />
                  {movie.releaseDate}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[#E4E4E7]">
                  <Clock className="h-3 w-3" />
                  {movie.mediaType === 'tv'
                    ? `${movie.seasons ?? 1} Seasons · ${movie.runtime}m/ep`
                    : `${movie.runtime} min`}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[#E4E4E7]">
                  <Globe className="h-3 w-3" />
                  {movie.language}
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
                  {movie.title}
                </h1>
                <p className="mt-1.5 text-sm italic text-[#A1A1AA]">"{movie.tagline}"</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {movie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/90"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <p className="max-w-3xl text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
                {movie.overview}
              </p>

              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openTrailer(movie.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E50914] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff1b27]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Trailer
                </button>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(movie.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                    saved
                      ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                      : 'border-white/20 bg-white/5 text-white hover:border-white/40'
                  }`}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? 'In Watchlist' : 'Add to Watchlist'}
                </button>

                <button
                  type="button"
                  onClick={() => markAsWatched(movie.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                    watched
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/20 bg-white/5 text-white hover:border-white/40'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {watched ? 'Watched' : 'Mark as Watched'}
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCollectionMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:border-white/40"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    Collections
                  </button>
                  {collectionMenuOpen && (
                    <div className="absolute left-0 top-12 z-30 w-56 rounded-2xl border border-white/10 bg-[#11131A] p-2 shadow-2xl">
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                        Save to Collection
                      </p>
                      {collections.map((col) => {
                        const inCol = col.movieIds.includes(movie.id)
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => toggleMovieInCollection(col.id, movie.id)}
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-white hover:bg-white/10"
                          >
                            <span className="truncate">{col.name}</span>
                            {inCol && <Check className="h-3.5 w-3.5 text-[#FF5C5C]" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => addToCompare(movie.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:border-white/40"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  Compare
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:border-white/40"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why We Recommend This + Interactive Rating & Production Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5C5C]">
                <Sparkles className="h-3.5 w-3.5" />
                Why We Recommend This
              </p>
              <p className="mt-1.5 text-sm text-white">
                {rec?.reason ?? 'Top-rated selection matching your cinematic profile.'}
              </p>
            </div>
            {rec && (
              <div className="flex gap-3 text-center">
                <div className="rounded-xl border border-white/10 bg-[#08090D] px-3 py-2">
                  <p className="text-[10px] uppercase text-[#A1A1AA]">Content</p>
                  <p className="font-display text-base font-bold text-white">
                    {rec.contentScore}%
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#08090D] px-3 py-2">
                  <p className="text-[10px] uppercase text-[#A1A1AA]">Collab</p>
                  <p className="font-display text-base font-bold text-white">
                    {rec.collaborativeScore}%
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#A1A1AA]">Rate this title:</span>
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
                      className={`h-5 w-5 ${
                        userRating >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#A1A1AA]/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
              {userRating > 0 && (
                <span className="text-xs font-semibold text-amber-400">{userRating}/5</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLike(movie.id, 'like')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  userLike === 'like'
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  userLike === 'dislike'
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

        {/* Production Details */}
        <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 text-sm">
          <h3 className="font-display text-base font-semibold text-white">Production Info</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#A1A1AA]">Director</span>
              <span className="text-right font-medium text-white">{movie.director}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#A1A1AA]">Studio</span>
              <span className="text-right font-medium text-white">{movie.production}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#A1A1AA]">Country</span>
              <span className="text-right font-medium text-white">{movie.country}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#A1A1AA]">Popularity</span>
              <span className="text-right font-medium text-white">{movie.popularity}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cast Section */}
      <section>
        <h2 className="mb-4 font-display text-xl font-semibold text-white">Cast & Characters</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {movie.cast.map((member) => (
            <div
              key={member.name}
              className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#11131A] p-3.5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E50914]/70 to-[#1E293B] font-display text-xs font-bold text-white">
                {member.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{member.name}</p>
                <p className="truncate text-xs text-[#A1A1AA]">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Similar Movies */}
      <MovieCarousel
        title="Similar Titles You Might Enjoy"
        subtitle="Computed from genre, cast, director, and thematic vector similarity"
        items={similar}
      />

      {/* User Reviews */}
      <section className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmitReview}
          className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#11131A] p-6"
        >
          <h3 className="font-display text-lg font-semibold text-white">Write a Review</h3>
          <div>
            <label className="mb-1.5 block text-xs text-[#A1A1AA]">Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setReviewRating(s)}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${
                      reviewRating >= s ? 'fill-amber-400 text-amber-400' : 'text-[#A1A1AA]/40'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#A1A1AA]">Your Thoughts</label>
            <textarea
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder={`What stood out in ${movie.title}?`}
              className="w-full rounded-xl border border-white/10 bg-[#08090D] p-3 text-sm text-white placeholder-[#A1A1AA]/60 outline-none focus:border-[#E50914]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#E50914] py-2.5 text-xs font-semibold text-white transition hover:bg-[#ff1b27]"
          >
            Publish Review
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <h3 className="font-display text-lg font-semibold text-white">
            Community Reviews ({movie.reviews.length})
          </h3>
          {movie.reviews.length > 0 ? (
            movie.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                      {rev.author.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-sm font-semibold text-white">{rev.author}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {rev.rating}
                    </span>
                    <span>· {rev.createdAt}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">{rev.comment}</p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-sm text-[#A1A1AA]">
              No reviews yet — share the first perspective on {movie.title}.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
