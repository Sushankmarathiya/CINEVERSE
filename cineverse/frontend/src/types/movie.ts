export type MediaType = 'movie' | 'tv'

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

export interface WatchlistCollection {
  id: string
  name: string
  description: string
  movieIds: string[]
  createdAt: string
}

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

export interface RecommendationResult {
  movie: Movie
  score: number
  contentScore: number
  collaborativeScore: number
  reason: string
  reasonTags: string[]
}

export interface RecommendationWeights {
  contentWeight: number
  collaborativeWeight: number
}
