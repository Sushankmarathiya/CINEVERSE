/** Supported catalog item categories. */
export type MediaType = 'movie' | 'tv'

/** Canonical genres used for filtering, taste vectors, and analytics. */
export type GenreType =
  | 'Action'
  | 'Adventure'
  | 'Comedy'
  | 'Drama'
  | 'Horror'
  | 'Romance'
  | 'Sci-Fi'
  | 'Thriller'
  | 'Mystery'
  | 'Fantasy'
  | 'Animation'
  | 'Documentary'
  | 'Crime'

/** Viewer moods used by the Mood Discovery engine and item metadata. */
export type MoodType =
  | 'Happy'
  | 'Romantic'
  | 'Emotional'
  | 'Adventure'
  | 'Suspense'
  | 'Scared'
  | 'Motivated'
  | 'Relaxed'
  | 'Mind-Blowing'
  | 'Something Different'

/** Top-level route identifiers handled by the application shell. */
export type PageId =
  | 'home'
  | 'discover'
  | 'movies'
  | 'tv'
  | 'details'
  | 'watchlist'
  | 'for-you'
  | 'mood'
  | 'recent'
  | 'profile'
  | 'analytics'

export interface CastMember {
  name: string
  role: string
  initials: string
}

export interface MovieReview {
  id: string
  author: string
  rating: number
  comment: string
  createdAt: string
  helpful: number
}

/** Core catalog entry representing either a feature film or a TV series. */
export interface Movie {
  id: string
  title: string
  mediaType: MediaType
  tagline: string
  overview: string
  releaseYear: number
  releaseDate: string
  runtime: number
  seasons?: number
  genres: GenreType[]
  imdbRating: number
  popularity: number
  language: string
  director: string
  cast: CastMember[]
  keywords: string[]
  moods: MoodType[]
  posterUrl: string
  backdropUrl: string
  trailerYoutubeId: string
  palette: [string, string, string]
  production: string
  country: string
  isTrending?: boolean
  isHiddenGem?: boolean
  isRecentlyReleased?: boolean
  isRegionalTop?: boolean
  reviews: MovieReview[]
}

/** User-created themed list of saved catalog IDs. */
export interface WatchlistCollection {
  id: string
  name: string
  description: string
  movieIds: string[]
  createdAt: string
}

/** Explicit recommendation-tuning signals submitted by the user. */
export type FeedbackType =
  | 'more_like_this'
  | 'not_interested'
  | 'already_watched'
  | 'less_genre'

export interface FeedbackEntry {
  movieId: string
  type: FeedbackType
  genre?: GenreType
  timestamp: string
}

export interface WatchHistoryEntry {
  movieId: string
  watchedAt: string
  progress: number
}

/** Explicit and implicit taste preferences calibrated during onboarding. */
export interface UserPreferences {
  favoriteGenres: GenreType[]
  favoriteActors: string[]
  favoriteDirectors: string[]
  preferredLanguages: string[]
  favoriteMovieIds: string[]
  preferredDuration: 'any' | 'short' | 'medium' | 'epic'
  contentPreference: 'all' | 'movies' | 'tv'
  onboardingCompleted: boolean
}

export interface UserProfile {
  username: string
  handle: string
  bio: string
  memberSince: string
  region: string
}

/** Scored recommendation entry pairing a title with match breakdown and rationale. */
export interface RecommendationResult {
  movie: Movie
  score: number
  contentScore: number
  collaborativeScore: number
  reason: string
  reasonTags: string[]
}

/** Relative percentage weights (0–100) balancing content vs. collaborative scoring. */
export interface RecommendationWeights {
  contentWeight: number
  collaborativeWeight: number
}
