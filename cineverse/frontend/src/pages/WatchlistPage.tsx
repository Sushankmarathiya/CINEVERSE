import { useState } from 'react'
import { Bookmark, Check, FolderPlus, History, Plus, Star, Trash2 } from 'lucide-react'
import { CinematicImage } from '../components/CinematicImage'
import { MovieCard } from '../components/MovieCard'
import { useCineverse } from '../context/CineverseContext'

interface WatchlistPageProps {
  initialTab?: 'watchlist' | 'collections' | 'history'
}

/** Personal library page organizing saved watchlist titles, custom collections, and watch history. */
export function WatchlistPage({ initialTab = 'watchlist' }: WatchlistPageProps) {
  const {
    catalog,
    watchlist,
    collections,
    createCollection,
    deleteCollection,
    toggleMovieInCollection,
    watchHistory,
    markAsWatched,
    ratings,
    rateMovie,
    openMoviePage,
    setActivePage,
  } = useCineverse()

  const [tab, setTab] = useState<'watchlist' | 'collections' | 'history'>(initialTab)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')

  const watchlistMovies = watchlist
    .map((id) => catalog.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))

  const historyEntries = watchHistory
    .map((entry) => ({
      entry,
      movie: catalog.find((m) => m.id === entry.movieId),
    }))
    .filter((item): item is { entry: (typeof watchHistory)[number]; movie: NonNullable<typeof item.movie> } =>
      Boolean(item.movie)
    )

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    createCollection(newName, newDesc)
    setNewName('')
    setNewDesc('')
  }

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5C5C]">
            Personal Library
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Watchlist & Collections
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Organize your queue, curate themed collections, and review your watch history.
          </p>
        </div>

        {/* Tabs */}
        <div className="inline-flex rounded-full border border-white/10 bg-[#11131A] p-1">
          <button
            type="button"
            onClick={() => setTab('watchlist')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'watchlist' ? 'bg-[#E50914] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Watchlist ({watchlistMovies.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('collections')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'collections' ? 'bg-[#E50914] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <FolderPlus className="h-3.5 w-3.5" />
            Collections ({collections.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'history' ? 'bg-[#E50914] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            History ({historyEntries.length})
          </button>
        </div>
      </div>

      {tab === 'watchlist' && (
        <>
          {watchlistMovies.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {watchlistMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-[#11131A] p-12 text-center">
              <p className="font-display text-lg font-semibold text-white">
                Your watchlist is empty
              </p>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Save movies or series while browsing to build your personal queue.
              </p>
              <button
                type="button"
                onClick={() => setActivePage('discover')}
                className="mt-4 rounded-full bg-[#E50914] px-5 py-2 text-xs font-semibold text-white"
              >
                Explore Discover
              </button>
            </div>
          )}
        </>
      )}

      {tab === 'collections' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCollection}
            className="grid gap-3 rounded-2xl border border-white/[0.08] bg-[#11131A] p-4 sm:grid-cols-3"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Collection name (e.g. Late Night Thrillers)"
              className="rounded-xl border border-white/10 bg-[#08090D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/60 outline-none focus:border-[#E50914]"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description..."
              className="rounded-xl border border-white/10 bg-[#08090D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/60 outline-none focus:border-[#E50914]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ff1b27]"
            >
              <Plus className="h-4 w-4" />
              Create Collection
            </button>
          </form>

          <div className="grid gap-5 md:grid-cols-2">
            {collections.map((col) => {
              const items = col.movieIds
                .map((id) => catalog.find((m) => m.id === id))
                .filter((m): m is NonNullable<typeof m> => Boolean(m))

              return (
                <div
                  key={col.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#11131A] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {col.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#A1A1AA]">{col.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCollection(col.id)}
                        title="Delete collection"
                        className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/5 hover:text-[#FF5C5C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {items.length > 0 ? (
                      <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                        {items.map((m) => (
                          <div key={m.id} className="group relative overflow-hidden rounded-xl">
                            <div
                              onClick={() => openMoviePage(m.id)}
                              className="aspect-[2/3] cursor-pointer"
                            >
                              <CinematicImage movie={m} variant="poster" className="h-full w-full" />
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleMovieInCollection(col.id, m.id)}
                              title="Remove from collection"
                              className="absolute right-1 top-1 z-20 rounded-full bg-black/75 p-1 text-white opacity-0 transition group-hover:opacity-100"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-[#A1A1AA]">
                        No titles yet — open any movie and click "Collections" to add it here.
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-3">
          {historyEntries.length > 0 ? (
            historyEntries.map(({ entry, movie }) => {
              const userRating = ratings[movie.id] ?? 0
              return (
                <div
                  key={movie.id}
                  className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#11131A] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div
                    onClick={() => openMoviePage(movie.id)}
                    className="flex cursor-pointer items-center gap-4"
                  >
                    <CinematicImage
                      movie={movie}
                      variant="poster"
                      className="h-20 w-14 shrink-0 rounded-lg"
                    />
                    <div>
                      <h3 className="font-display text-base font-semibold text-white hover:text-[#FF5C5C]">
                        {movie.title}
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">
                        {movie.releaseYear} · {movie.genres.slice(0, 2).join(', ')} · Watched{' '}
                        {new Date(entry.watchedAt).toLocaleDateString()}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#E50914]"
                            style={{ width: `${entry.progress}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#A1A1AA]">{entry.progress}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => rateMovie(movie.id, star)}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              userRating >= star
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#A1A1AA]/35'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => markAsWatched(movie.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-white"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Remove
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="rounded-3xl border border-white/10 bg-[#11131A] p-12 text-center text-sm text-[#A1A1AA]">
              Your watch history is empty. Mark titles as watched to track them here!
            </div>
          )}
        </div>
      )}
    </div>
  )
}
