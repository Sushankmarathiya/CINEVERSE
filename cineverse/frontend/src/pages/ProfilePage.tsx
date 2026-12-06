import { useState } from 'react'
import {
  BarChart3,
  Bookmark,
  Check,
  Edit3,
  Film,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react'
import { CinematicImage } from '../components/CinematicImage'
import { useCineverse } from '../context/CineverseContext'

/** User profile page with editable bio/region, taste summary cards, and activity shortcuts. */
export function ProfilePage() {
  const {
    catalog,
    profile,
    updateProfile,
    preferences,
    tasteDna,
    watchHistory,
    recommendations,
    ratings,
    openMoviePage,
    setOnboardingOpen,
    setActivePage,
  } = useCineverse()

  const [editing, setEditing] = useState(false)
  const [username, setUsername] = useState(profile.username)
  const [bio, setBio] = useState(profile.bio)
  const [region, setRegion] = useState(profile.region)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({
      username: username.trim() || profile.username,
      bio: bio.trim() || profile.bio,
      region: region.trim() || profile.region,
    })
    setEditing(false)
  }

  const recentlyWatched = watchHistory
    .map((entry) => ({
      entry,
      movie: catalog.find((m) => m.id === entry.movieId),
    }))
    .filter((item): item is { entry: (typeof watchHistory)[number]; movie: NonNullable<typeof item.movie> } =>
      Boolean(item.movie)
    )

  return (
    <div className="space-y-8 pb-14">
      {/* Profile Hero Header */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E50914] to-[#7F1D1D] font-display text-3xl font-bold text-white shadow-xl">
              {profile.username.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {profile.username}
                </h1>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-[#A1A1AA]">
                  {profile.handle}
                </span>
                <span className="rounded-full bg-[#E50914]/15 px-2.5 py-0.5 text-xs font-medium text-[#FF5C5C]">
                  Member since {profile.memberSince}
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm text-[#D4D4D8]">{profile.bio}</p>
              <p className="mt-1.5 text-xs text-[#A1A1AA]">Region: {profile.region}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:border-white/30"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff1b27]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Edit Preferences
            </button>
          </div>
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Display Name</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-sm text-white outline-none focus:border-[#E50914]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Region</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-sm text-white outline-none focus:border-[#E50914]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Bio</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#08090D] px-3 py-2 text-sm text-white outline-none focus:border-[#E50914]"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-5 py-2 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Titles Watched</span>
            <Film className="h-4 w-4 text-[#FF5C5C]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {tasteDna.totalWatched}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Average Rating</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {tasteDna.averageRating}
            <span className="text-base font-normal text-[#A1A1AA]"> / 5</span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Watchlist Queue</span>
            <Bookmark className="h-4 w-4 text-[#FF5C5C]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {tasteDna.watchlistCount}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('analytics')}
          className="flex flex-col justify-between rounded-2xl border border-[#E50914]/30 bg-[#E50914]/10 p-5 text-left transition hover:bg-[#E50914]/20"
        >
          <div className="flex items-center justify-between text-xs text-[#FF5C5C]">
            <span>Top Taste DNA</span>
            <BarChart3 className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">
            {tasteDna.topGenre} →
          </p>
        </button>
      </section>

      {/* Favourite Genres, Directors, Actors */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <h2 className="font-display text-base font-semibold text-white">Favourite Genres</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {preferences.favoriteGenres.map((g) => (
              <span
                key={g}
                className="rounded-full border border-[#E50914]/35 bg-[#E50914]/10 px-3 py-1 text-xs font-medium text-white"
              >
                {g}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <h2 className="font-display text-base font-semibold text-white">Favourite Directors</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {preferences.favoriteDirectors.map((d) => (
              <span
                key={d}
                className="rounded-full border border-white/10 bg-[#08090D] px-3 py-1 text-xs text-[#E4E4E7]"
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <h2 className="font-display text-base font-semibold text-white">Favourite Actors</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {preferences.favoriteActors.map((a) => (
              <span
                key={a}
                className="rounded-full border border-white/10 bg-[#08090D] px-3 py-1 text-xs text-[#E4E4E7]"
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Watched & Recommendation History */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Recently Watched</h2>
            <button
              type="button"
              onClick={() => setActivePage('recent')}
              className="text-xs text-[#FF5C5C] hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentlyWatched.slice(0, 4).map(({ movie, entry }) => (
              <div
                key={movie.id}
                onClick={() => openMoviePage(movie.id)}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.06] bg-[#08090D]/70 p-2.5 transition hover:border-white/20"
              >
                <CinematicImage
                  movie={movie}
                  variant="poster"
                  className="h-14 w-10 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{movie.title}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    {movie.genres.slice(0, 2).join(', ')} ·{' '}
                    {new Date(entry.watchedAt).toLocaleDateString()}
                  </p>
                </div>
                {ratings[movie.id] && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                    ★ {ratings[movie.id]}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <Sparkles className="h-4 w-4 text-[#FF5C5C]" />
              Top Personal Recommendations
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('for-you')}
              className="text-xs text-[#FF5C5C] hover:underline"
            >
              Open For You
            </button>
          </div>
          <div className="space-y-3">
            {recommendations.slice(0, 4).map((rec) => (
              <div
                key={rec.movie.id}
                onClick={() => openMoviePage(rec.movie.id)}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.06] bg-[#08090D]/70 p-2.5 transition hover:border-white/20"
              >
                <CinematicImage
                  movie={rec.movie}
                  variant="poster"
                  className="h-14 w-10 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{rec.movie.title}</p>
                  <p className="truncate text-xs text-[#A1A1AA]">{rec.reason}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E50914]/15 px-2.5 py-0.5 text-xs font-bold text-[#FF5C5C]">
                  {rec.score}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
