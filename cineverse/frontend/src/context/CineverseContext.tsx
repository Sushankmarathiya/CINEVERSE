import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MOVIES } from '../data/movies'
import type {
  FeedbackEntry,
  FeedbackType,
  GenreType,
  Movie,
  MovieReview,
  PageId,
  RecommendationResult,
  RecommendationWeights,
  UserPreferences,
  UserProfile,
  WatchHistoryEntry,
  WatchlistCollection,
} from '../types/movie'
import {
  computeHybridRecommendations,
  computeTasteDna,
  type TasteDnaSummary,
} from '../utils/recommendations'

interface ToastMessage {
  id: string
  message: string
}

interface CineverseContextValue {
  catalog: Movie[]
  activePage: PageId
  setActivePage: (page: PageId) => void
  selectedMovieId: string
  quickModalMovieId: string | null
  trailerMovieId: string | null
  onboardingOpen: boolean
  setOnboardingOpen: (open: boolean) => void
  compareMovieIds: [string | null, string | null]
  compareOpen: boolean
  setCompareOpen: (open: boolean) => void
  addToCompare: (movieId: string) => void
  setCompareSlot: (slot: 0 | 1, movieId: string | null) => void

  openMoviePage: (movieId: string) => void
  openQuickModal: (movieId: string | null) => void
  openTrailer: (movieId: string | null) => void

  searchQuery: string
  setSearchQuery: (q: string) => void

  profile: UserProfile
  updateProfile: (patch: Partial<UserProfile>) => void

  preferences: UserPreferences
  updatePreferences: (patch: Partial<UserPreferences>) => void

  watchlist: string[]
  toggleWatchlist: (movieId: string) => void
  isInWatchlist: (movieId: string) => boolean

  collections: WatchlistCollection[]
  createCollection: (name: string, description: string) => void
  toggleMovieInCollection: (collectionId: string, movieId: string) => void
  deleteCollection: (collectionId: string) => void

  watchHistory: WatchHistoryEntry[]
  markAsWatched: (movieId: string) => void
  isWatched: (movieId: string) => boolean

  ratings: Record<string, number>
  rateMovie: (movieId: string, rating: number) => void

  likes: Record<string, 'like' | 'dislike'>
  toggleLike: (movieId: string, value: 'like' | 'dislike') => void

  feedback: FeedbackEntry[]
  submitFeedback: (movieId: string, type: FeedbackType, genre?: GenreType) => void
  resetFeedback: () => void

  weights: RecommendationWeights
  setWeights: (weights: RecommendationWeights) => void

  addReview: (movieId: string, rating: number, comment: string) => void

  recommendations: RecommendationResult[]
  tasteDna: TasteDnaSummary
  surpriseMe: () => void
  showToast: (message: string) => void
  toasts: ToastMessage[]
}

/** LocalStorage key for persisting user state across browser sessions. */
const STORAGE_KEY = 'cineverse_state_v1'

const DEFAULT_PREFERENCES: UserPreferences = {
  favoriteGenres: ['Sci-Fi', 'Thriller', 'Mystery', 'Drama'],
  favoriteActors: ['Timothée Chalamet', 'Amy Adams', 'Cillian Murphy', 'Zendaya'],
  favoriteDirectors: ['Denis Villeneuve', 'Christopher Nolan'],
  preferredLanguages: ['English', 'Korean'],
  favoriteMovieIds: ['interstellar', 'inception', 'blade-runner-2049', 'parasite', 'arrival'],
  preferredDuration: 'any',
  contentPreference: 'all',
  onboardingCompleted: true,
}

const DEFAULT_PROFILE: UserProfile = {
  username: 'Sushant',
  handle: '@cinephile_sushant',
  bio: 'Exploring atmospheric sci-fi, razor-sharp psychological thrillers, and international cinema.',
  memberSince: '2026',
  region: 'India',
}

const DEFAULT_COLLECTIONS: WatchlistCollection[] = [
  {
    id: 'col-weekend',
    name: 'Weekend Movies',
    description: 'High-priority cinema queued for Friday & Saturday nights.',
    movieIds: ['dune-part-two', 'parasite', 'whiplash'],
    createdAt: '2026-03-01',
  },
  {
    id: 'col-scifi',
    name: 'Favourite Sci-Fi',
    description: 'Cerebral space odysseys and speculative worlds.',
    movieIds: ['interstellar', 'blade-runner-2049', 'arrival', 'ex-machina'],
    createdAt: '2026-03-05',
  },
  {
    id: 'col-must-watch',
    name: 'Must Watch Series',
    description: 'Prestige television with tight pacing and unforgettable twists.',
    movieIds: ['severance', 'dark', 'arcane'],
    createdAt: '2026-03-10',
  },
]

const DEFAULT_WATCH_HISTORY: WatchHistoryEntry[] = [
  { movieId: 'interstellar', watchedAt: '2026-04-12T21:10:00Z', progress: 100 },
  { movieId: 'inception', watchedAt: '2026-04-09T20:00:00Z', progress: 100 },
  { movieId: 'parasite', watchedAt: '2026-04-04T22:15:00Z', progress: 100 },
  { movieId: 'arrival', watchedAt: '2026-03-28T19:30:00Z', progress: 100 },
  { movieId: 'severance', watchedAt: '2026-03-21T21:45:00Z', progress: 85 },
]

interface PersistedState {
  profile: UserProfile
  preferences: UserPreferences
  watchlist: string[]
  collections: WatchlistCollection[]
  watchHistory: WatchHistoryEntry[]
  ratings: Record<string, number>
  likes: Record<string, 'like' | 'dislike'>
  feedback: FeedbackEntry[]
  weights: RecommendationWeights
  customReviews: Record<string, MovieReview[]>
}

/** Hydrates persisted user state from localStorage, falling back to seeded defaults. */
function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      return {
        profile: parsed.profile ?? DEFAULT_PROFILE,
        preferences: parsed.preferences ?? DEFAULT_PREFERENCES,
        watchlist: parsed.watchlist ?? ['dune-part-two', 'severance', 'ex-machina', 'past-lives', 'arcane'],
        collections: parsed.collections ?? DEFAULT_COLLECTIONS,
        watchHistory: parsed.watchHistory ?? DEFAULT_WATCH_HISTORY,
        ratings: parsed.ratings ?? {
          interstellar: 5,
          inception: 5,
          parasite: 5,
          arrival: 4.5,
          'blade-runner-2049': 4.5,
        },
        likes: parsed.likes ?? {
          interstellar: 'like',
          inception: 'like',
          parasite: 'like',
        },
        feedback: parsed.feedback ?? [],
        weights: parsed.weights ?? { contentWeight: 60, collaborativeWeight: 40 },
        customReviews: parsed.customReviews ?? {},
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    profile: DEFAULT_PROFILE,
    preferences: DEFAULT_PREFERENCES,
    watchlist: ['dune-part-two', 'severance', 'ex-machina', 'past-lives', 'arcane'],
    collections: DEFAULT_COLLECTIONS,
    watchHistory: DEFAULT_WATCH_HISTORY,
    ratings: {
      interstellar: 5,
      inception: 5,
      parasite: 5,
      arrival: 4.5,
      'blade-runner-2049': 4.5,
    },
    likes: {
      interstellar: 'like',
      inception: 'like',
      parasite: 'like',
    },
    feedback: [],
    weights: { contentWeight: 60, collaborativeWeight: 40 },
    customReviews: {},
  }
}

const CineverseContext = createContext<CineverseContextValue | null>(null)

/**
 * Global state provider for CINEVERSE: manages navigation, modal overlays,
 * localStorage persistence, and live AI recommendation / Taste DNA computation.
 */
export function CineverseProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadState())
  const [activePage, setActivePageState] = useState<PageId>('home')
  const [selectedMovieId, setSelectedMovieId] = useState<string>('dune-part-two')
  const [quickModalMovieId, setQuickModalMovieId] = useState<string | null>(null)
  const [trailerMovieId, setTrailerMovieId] = useState<string | null>(null)
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false)
  const [compareMovieIds, setCompareMovieIds] = useState<[string | null, string | null]>([
    'interstellar',
    'inception',
  ])
  const [compareOpen, setCompareOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
    } catch {
      // ignore storage quota errors
    }
  }, [persisted])

  const showToast = (message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }

  // Prepend user-authored reviews to the static catalog reviews
  const catalog = useMemo(() => {
    return MOVIES.map((m) => ({
      ...m,
      reviews: [...(persisted.customReviews[m.id] ?? []), ...m.reviews],
    }))
  }, [persisted.customReviews])

  const setActivePage = (page: PageId) => {
    setActivePageState(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openMoviePage = (movieId: string) => {
    setSelectedMovieId(movieId)
    setQuickModalMovieId(null)
    setActivePage('details')
  }

  const openQuickModal = (movieId: string | null) => {
    setQuickModalMovieId(movieId)
  }

  const openTrailer = (movieId: string | null) => {
    setTrailerMovieId(movieId)
  }

  const updateProfile = (patch: Partial<UserProfile>) => {
    setPersisted((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }))
    showToast('Profile updated')
  }

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setPersisted((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }))
  }

  const toggleWatchlist = (movieId: string) => {
    const movie = catalog.find((m) => m.id === movieId)
    setPersisted((prev) => {
      const exists = prev.watchlist.includes(movieId)
      const next = exists
        ? prev.watchlist.filter((id) => id !== movieId)
        : [movieId, ...prev.watchlist]
      showToast(
        exists
          ? `Removed "${movie?.title ?? 'Title'}" from Watchlist`
          : `Added "${movie?.title ?? 'Title'}" to Watchlist`
      )
      return { ...prev, watchlist: next }
    })
  }

  const isInWatchlist = (movieId: string) => persisted.watchlist.includes(movieId)

  const createCollection = (name: string, description: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const newCol: WatchlistCollection = {
      id: `col-${Date.now()}`,
      name: trimmed,
      description: description.trim() || 'Custom curated collection',
      movieIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setPersisted((prev) => ({
      ...prev,
      collections: [newCol, ...prev.collections],
    }))
    showToast(`Created collection "${trimmed}"`)
  }

  const toggleMovieInCollection = (collectionId: string, movieId: string) => {
    setPersisted((prev) => ({
      ...prev,
      collections: prev.collections.map((c) => {
        if (c.id !== collectionId) return c
        const has = c.movieIds.includes(movieId)
        return {
          ...c,
          movieIds: has ? c.movieIds.filter((id) => id !== movieId) : [movieId, ...c.movieIds],
        }
      }),
    }))
    showToast('Updated collection')
  }

  const deleteCollection = (collectionId: string) => {
    setPersisted((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collectionId),
    }))
    showToast('Collection deleted')
  }

  const markAsWatched = (movieId: string) => {
    const movie = catalog.find((m) => m.id === movieId)
    setPersisted((prev) => {
      const exists = prev.watchHistory.some((w) => w.movieId === movieId)
      const next = exists
        ? prev.watchHistory.filter((w) => w.movieId !== movieId)
        : [{ movieId, watchedAt: new Date().toISOString(), progress: 100 }, ...prev.watchHistory]
      showToast(
        exists
          ? `Unmarked "${movie?.title ?? 'Title'}" as watched`
          : `Marked "${movie?.title ?? 'Title'}" as watched`
      )
      return { ...prev, watchHistory: next }
    })
  }

  const isWatched = (movieId: string) =>
    persisted.watchHistory.some((w) => w.movieId === movieId)

  const rateMovie = (movieId: string, rating: number) => {
    const movie = catalog.find((m) => m.id === movieId)
    setPersisted((prev) => ({
      ...prev,
      ratings: { ...prev.ratings, [movieId]: rating },
    }))
    showToast(`Rated "${movie?.title ?? 'Title'}" ${rating}/5 ★`)
  }

  const toggleLike = (movieId: string, value: 'like' | 'dislike') => {
    setPersisted((prev) => {
      const current = prev.likes[movieId]
      const nextLikes = { ...prev.likes }
      if (current === value) {
        delete nextLikes[movieId]
      } else {
        nextLikes[movieId] = value
      }
      return { ...prev, likes: nextLikes }
    })
  }

  const submitFeedback = (movieId: string, type: FeedbackType, genre?: GenreType) => {
    const entry: FeedbackEntry = {
      movieId,
      type,
      genre,
      timestamp: new Date().toISOString(),
    }
    setPersisted((prev) => {
      const nextHistory =
        type === 'already_watched' && !prev.watchHistory.some((w) => w.movieId === movieId)
          ? [{ movieId, watchedAt: new Date().toISOString(), progress: 100 }, ...prev.watchHistory]
          : prev.watchHistory
      return {
        ...prev,
        feedback: [entry, ...prev.feedback],
        watchHistory: nextHistory,
      }
    })
    const labels: Record<FeedbackType, string> = {
      more_like_this: 'Boosted similar recommendations for you',
      not_interested: 'Hidden from your recommendations',
      already_watched: 'Moved to your Watch History',
      less_genre: `Dialing down ${genre ?? 'this genre'} in your feed`,
    }
    showToast(labels[type])
  }

  const resetFeedback = () => {
    setPersisted((prev) => ({ ...prev, feedback: [] }))
    showToast('Recommendation feedback signals cleared')
  }

  const setWeights = (weights: RecommendationWeights) => {
    setPersisted((prev) => ({ ...prev, weights }))
  }

  const addReview = (movieId: string, rating: number, comment: string) => {
    const trimmed = comment.trim()
    if (!trimmed) return
    const review: MovieReview = {
      id: `rev-${Date.now()}`,
      author: persisted.profile.username,
      rating,
      comment: trimmed,
      createdAt: new Date().toISOString().slice(0, 10),
      helpful: 1,
    }
    setPersisted((prev) => ({
      ...prev,
      ratings: { ...prev.ratings, [movieId]: rating },
      customReviews: {
        ...prev.customReviews,
        [movieId]: [review, ...(prev.customReviews[movieId] ?? [])],
      },
    }))
    showToast('Your review has been published')
  }

  const addToCompare = (movieId: string) => {
    setCompareMovieIds(([first, second]) => {
      if (first === movieId || second === movieId) return [first, second]
      if (!first) return [movieId, second]
      return [first, movieId]
    })
    setCompareOpen(true)
  }

  const setCompareSlot = (slot: 0 | 1, movieId: string | null) => {
    setCompareMovieIds((prev) => (slot === 0 ? [movieId, prev[1]] : [prev[0], movieId]))
  }

  const recommendations = useMemo(
    () =>
      computeHybridRecommendations(
        catalog,
        {
          preferences: persisted.preferences,
          watchlist: persisted.watchlist,
          watchHistory: persisted.watchHistory,
          ratings: persisted.ratings,
          likes: persisted.likes,
          feedback: persisted.feedback,
        },
        persisted.weights
      ),
    [catalog, persisted]
  )

  const tasteDna = useMemo(
    () =>
      computeTasteDna(catalog, {
        preferences: persisted.preferences,
        watchlist: persisted.watchlist,
        watchHistory: persisted.watchHistory,
        ratings: persisted.ratings,
        likes: persisted.likes,
        feedback: persisted.feedback,
      }),
    [catalog, persisted]
  )

  const surpriseMe = () => {
    const topPool = recommendations.slice(0, 8)
    const chosen = topPool[Math.floor(Math.random() * topPool.length)] ?? recommendations[0]
    if (chosen) {
      openQuickModal(chosen.movie.id)
      showToast(`Surprise pick (${chosen.score}% match): ${chosen.movie.title}`)
    }
  }

  return (
    <CineverseContext.Provider
      value={{
        catalog,
        activePage,
        setActivePage,
        selectedMovieId,
        quickModalMovieId,
        trailerMovieId,
        onboardingOpen,
        setOnboardingOpen,
        compareMovieIds,
        compareOpen,
        setCompareOpen,
        addToCompare,
        setCompareSlot,
        openMoviePage,
        openQuickModal,
        openTrailer,
        searchQuery,
        setSearchQuery,
        profile: persisted.profile,
        updateProfile,
        preferences: persisted.preferences,
        updatePreferences,
        watchlist: persisted.watchlist,
        toggleWatchlist,
        isInWatchlist,
        collections: persisted.collections,
        createCollection,
        toggleMovieInCollection,
        deleteCollection,
        watchHistory: persisted.watchHistory,
        markAsWatched,
        isWatched,
        ratings: persisted.ratings,
        rateMovie,
        likes: persisted.likes,
        toggleLike,
        feedback: persisted.feedback,
        submitFeedback,
        resetFeedback,
        weights: persisted.weights,
        setWeights,
        addReview,
        recommendations,
        tasteDna,
        surpriseMe,
        showToast,
        toasts,
      }}
    >
      {children}
    </CineverseContext.Provider>
  )
}

/** Hook to access CINEVERSE catalog, user state, and recommendation actions. */
export function useCineverse() {
  const ctx = useContext(CineverseContext)
  if (!ctx) throw new Error('useCineverse must be used inside CineverseProvider')
  return ctx
}
