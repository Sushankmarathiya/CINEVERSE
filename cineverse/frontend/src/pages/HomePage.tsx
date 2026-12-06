import { useCallback, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { HeroSection } from '../components/HeroSection'
import { GenreFilter } from '../components/GenreFilter'
import { MovieCarousel } from '../components/MovieCarousel'
import { useCineverse } from '../context/CineverseContext'
import type { GenreType } from '../types/movie'
import { getSimilarMovies } from '../utils/recommendations'

/** Main dashboard displaying the cycling hero banner, genre filter, and 9 curated carousels. */
export function HomePage() {
  const {
    catalog,
    recommendations,
    watchHistory,
    preferences,
    profile,
    setActivePage,
  } = useCineverse()

  const [selectedGenre, setSelectedGenre] = useState<GenreType | 'All'>('All')

  const filterByGenre = useCallback(
    <T extends { genres: GenreType[] }>(list: T[]) =>
      selectedGenre === 'All' ? list : list.filter((m) => m.genres.includes(selectedGenre)),
    [selectedGenre]
  )

  const recItems = useMemo(
    () =>
      recommendations
        .filter((r) => selectedGenre === 'All' || r.movie.genres.includes(selectedGenre))
        .slice(0, 12)
        .map((r) => ({
          movie: r.movie,
          matchScore: r.score,
          reason: r.reason,
        })),
    [recommendations, selectedGenre]
  )

  const lastWatchedMovie = useMemo(() => {
    const first = watchHistory[0]
    return catalog.find((m) => m.id === first?.movieId) ?? catalog[1]
  }, [catalog, watchHistory])

  const becauseWatchedItems = useMemo(() => {
    if (!lastWatchedMovie) return []
    return filterByGenre(getSimilarMovies(lastWatchedMovie, catalog, 10)).map((m) => ({
      movie: m,
    }))
  }, [catalog, filterByGenre, lastWatchedMovie])

  const trendingItems = useMemo(
    () =>
      filterByGenre(
        catalog.filter((m) => m.isTrending).sort((a, b) => b.popularity - a.popularity)
      ).map((m) => ({ movie: m })),
    [catalog, filterByGenre]
  )

  const popularItems = useMemo(
    () =>
      filterByGenre([...catalog].sort((a, b) => b.popularity - a.popularity))
        .slice(0, 12)
        .map((m) => ({ movie: m })),
    [catalog, filterByGenre]
  )

  const topRatedItems = useMemo(
    () =>
      filterByGenre([...catalog].sort((a, b) => b.imdbRating - a.imdbRating))
        .slice(0, 12)
        .map((m) => ({ movie: m })),
    [catalog, filterByGenre]
  )

  const recentlyReleasedItems = useMemo(
    () =>
      filterByGenre(
        catalog
          .filter((m) => m.isRecentlyReleased || m.releaseYear >= 2022)
          .sort((a, b) => b.releaseYear - a.releaseYear)
      ).map((m) => ({ movie: m })),
    [catalog, filterByGenre]
  )

  const hiddenGemsItems = useMemo(
    () =>
      filterByGenre(catalog.filter((m) => m.isHiddenGem)).map((m) => ({
        movie: m,
        reason: `Critically acclaimed ${m.genres[0]} gem (${m.imdbRating} IMDb)`,
      })),
    [catalog, filterByGenre]
  )

  const favouriteGenresItems = useMemo(() => {
    const favs = new Set(preferences.favoriteGenres)
    return filterByGenre(catalog.filter((m) => m.genres.some((g) => favs.has(g))))
      .slice(0, 12)
      .map((m) => ({ movie: m }))
  }, [catalog, filterByGenre, preferences.favoriteGenres])

  const regionalItems = useMemo(
    () =>
      filterByGenre(
        catalog.filter((m) => m.isRegionalTop || m.popularity >= 90)
      ).map((m) => ({ movie: m })),
    [catalog, filterByGenre]
  )

  return (
    <div className="space-y-10 pb-14">
      <HeroSection />

      {/* Quick Genre Filter Bar + Mood Entry */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#11131A]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <GenreFilter selected={selectedGenre} onChange={setSelectedGenre} />
        </div>
        <button
          type="button"
          onClick={() => setActivePage('mood')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E50914]/40 bg-[#E50914]/10 px-4 py-2 text-xs font-semibold text-[#FF5C5C] transition hover:bg-[#E50914] hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5" />
          What Are You in the Mood For?
        </button>
      </div>

      <MovieCarousel
        title="Recommended For You"
        subtitle="Ranked by your hybrid content + collaborative taste engine"
        items={recItems}
        onSeeAll={() => setActivePage('for-you')}
      />

      {lastWatchedMovie && becauseWatchedItems.length > 0 && (
        <MovieCarousel
          title={`Because You Watched ${lastWatchedMovie.title}`}
          subtitle="TF-IDF similarity & taste cluster matches"
          items={becauseWatchedItems}
        />
      )}

      <MovieCarousel
        title="Trending This Week"
        subtitle="Most talked-about films and series right now"
        items={trendingItems}
        onSeeAll={() => setActivePage('discover')}
      />

      <MovieCarousel
        title="Popular Movies & Series"
        items={popularItems}
        onSeeAll={() => setActivePage('discover')}
      />

      <MovieCarousel
        title="Top Rated"
        subtitle="Highest IMDb acclaim across the Cineverse catalog"
        items={topRatedItems}
        onSeeAll={() => setActivePage('discover')}
      />

      <MovieCarousel
        title="Recently Released"
        items={recentlyReleasedItems}
      />

      <MovieCarousel
        title="Hidden Gems"
        subtitle="Underrated masterpieces worth discovering tonight"
        items={hiddenGemsItems}
      />

      <MovieCarousel
        title="Your Favourite Genres"
        subtitle={
          preferences.favoriteGenres.length > 0
            ? `Curated from ${preferences.favoriteGenres.slice(0, 3).join(', ')}`
            : 'Personal genre picks'
        }
        items={favouriteGenresItems}
      />

      <MovieCarousel
        title={`Most Watched in ${profile.region}`}
        items={regionalItems}
      />
    </div>
  )
}
