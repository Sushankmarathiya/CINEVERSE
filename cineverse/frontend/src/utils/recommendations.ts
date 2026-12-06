import type {
  FeedbackEntry,
  GenreType,
  Movie,
  RecommendationResult,
  RecommendationWeights,
  UserPreferences,
  WatchHistoryEntry,
} from '../types/movie'

/** Aggregated user interactions and preferences consumed by the recommendation engine. */
export interface UserSignals {
  preferences: UserPreferences
  watchlist: string[]
  watchHistory: WatchHistoryEntry[]
  ratings: Record<string, number>
  likes: Record<string, 'like' | 'dislike'>
  feedback: FeedbackEntry[]
}

/**
 * Curated co-watch / taste-cluster adjacency map simulating collaborative filtering peers
 * in a client-side environment (ordered by affinity strength).
 */
const COLLABORATIVE_CLUSTERS: Record<string, string[]> = {
  interstellar: ['arrival', 'inception', 'blade-runner-2049', 'ex-machina', 'dark', 'dune-part-two'],
  inception: ['interstellar', 'the-dark-knight', 'severance', 'dark', 'ex-machina', 'the-matrix'],
  'dune-part-two': ['dune', 'blade-runner-2049', 'interstellar', 'mad-max-fury-road', 'arrival'],
  dune: ['dune-part-two', 'blade-runner-2049', 'arrival', 'interstellar', 'foundation'],
  'blade-runner-2049': ['ex-machina', 'dune-part-two', 'her', 'interstellar', 'the-batman'],
  oppenheimer: ['sicario', 'succession', 'whiplash', 'the-dark-knight', 'parasite'],
  'the-dark-knight': ['the-batman', 'inception', 'sicario', 'oppenheimer', 'the-matrix'],
  parasite: ['knives-out', 'get-out', 'whiplash', 'succession', 'poor-things'],
  eeao: ['spiderverse', 'poor-things', 'her', 'past-lives', 'spirited-away'],
  arrival: ['interstellar', 'ex-machina', 'dune', 'past-lives', 'dark'],
  'mad-max-fury-road': ['dune-part-two', 'the-matrix', 'arcane', 'sicario'],
  whiplash: ['the-bear', 'la-la-land', 'parasite', 'oppenheimer'],
  'ex-machina': ['her', 'blade-runner-2049', 'severance', 'arrival', 'dark'],
  her: ['past-lives', 'la-la-land', 'ex-machina', 'eeao'],
  'past-lives': ['her', 'la-la-land', 'the-bear', 'arrival'],
  'poor-things': ['eeao', 'parasite', 'her', 'spirited-away'],
  'spirited-away': ['spiderverse', 'arcane', 'eeao', 'past-lives'],
  sicario: ['the-batman', 'oppenheimer', 'the-dark-knight', 'severance'],
  'la-la-land': ['whiplash', 'past-lives', 'her'],
  'the-matrix': ['inception', 'blade-runner-2049', 'mad-max-fury-road', 'arcane'],
  'knives-out': ['parasite', 'get-out', 'succession', 'severance'],
  'get-out': ['parasite', 'knives-out', 'severance', 'stranger-things'],
  'the-batman': ['the-dark-knight', 'sicario', 'blade-runner-2049', 'arcane'],
  spiderverse: ['arcane', 'spirited-away', 'eeao', 'the-dark-knight'],
  severance: ['dark', 'ex-machina', 'succession', 'get-out', 'inception'],
  dark: ['severance', 'arrival', 'interstellar', 'stranger-things'],
  arcane: ['spiderverse', 'the-batman', 'spirited-away', 'mad-max-fury-road'],
  'the-bear': ['whiplash', 'succession', 'past-lives'],
  succession: ['the-bear', 'oppenheimer', 'parasite', 'severance'],
  'stranger-things': ['dark', 'get-out', 'spiderverse'],
}

/**
 * Converts a movie's metadata (genres, moods, keywords, director, language, cast)
 * into a weighted sparse feature vector for cosine similarity scoring.
 */
function getMovieTokens(movie: Movie): Map<string, number> {
  const weights = new Map<string, number>()
  const add = (token: string, weight: number) => {
    const key = token.toLowerCase().trim()
    if (!key) return
    weights.set(key, (weights.get(key) ?? 0) + weight)
  }

  movie.genres.forEach((g) => add(`genre:${g}`, 3.0))
  movie.moods.forEach((m) => add(`mood:${m}`, 1.8))
  movie.keywords.forEach((k) => add(`kw:${k}`, 1.6))
  add(`director:${movie.director}`, 2.5)
  add(`lang:${movie.language}`, 1.0)
  movie.cast.forEach((c) => add(`actor:${c.name}`, 1.5))
  return weights
}

/** Computes cosine similarity in [0, 1] between two sparse weighted token maps. */
function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (const [, v] of a) normA += v * v
  for (const [, v] of b) normB += v * v
  for (const [k, v] of a) {
    const bv = b.get(k)
    if (bv) dot += v * bv
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

function durationMatches(runtime: number, pref: UserPreferences['preferredDuration']): boolean {
  if (pref === 'any') return true
  if (pref === 'short') return runtime <= 110
  if (pref === 'medium') return runtime > 105 && runtime <= 145
  return runtime > 140
}

/**
 * Ranks catalog titles using a hybrid of content-based cosine similarity and
 * collaborative peer-cluster overlap, then generates human-readable explanations.
 */
export function computeHybridRecommendations(
  catalog: Movie[],
  signals: UserSignals,
  weights: RecommendationWeights
): RecommendationResult[] {
  const { preferences, watchlist, watchHistory, ratings, likes, feedback } = signals

  const excludedIds = new Set(
    feedback
      .filter((f) => f.type === 'not_interested' || f.type === 'already_watched')
      .map((f) => f.movieId)
  )
  const penalizedGenres = new Set(
    feedback.filter((f) => f.type === 'less_genre' && f.genre).map((f) => f.genre as GenreType)
  )
  const boostedMovieIds = new Set(
    feedback.filter((f) => f.type === 'more_like_this').map((f) => f.movieId)
  )

  const watchedIds = new Set(watchHistory.map((w) => w.movieId))
  const anchorMovies = new Map<string, number>()

  for (const id of preferences.favoriteMovieIds) {
    anchorMovies.set(id, 1.0)
  }
  for (const id of watchlist) {
    anchorMovies.set(id, Math.max(anchorMovies.get(id) ?? 0, 0.75))
  }
  for (const [id, rating] of Object.entries(ratings)) {
    if (rating >= 4) anchorMovies.set(id, 1.2)
    else if (rating <= 2) anchorMovies.set(id, -0.8)
  }
  for (const [id, status] of Object.entries(likes)) {
    if (status === 'like') anchorMovies.set(id, Math.max(anchorMovies.get(id) ?? 0, 1.0))
    if (status === 'dislike') anchorMovies.set(id, -1.0)
  }
  for (const id of boostedMovieIds) {
    anchorMovies.set(id, 1.4)
  }

  // Build user taste vector
  const userVector = new Map<string, number>()
  const addUserToken = (token: string, weight: number) => {
    const k = token.toLowerCase().trim()
    userVector.set(k, (userVector.get(k) ?? 0) + weight)
  }

  preferences.favoriteGenres.forEach((g) => addUserToken(`genre:${g}`, 3.5))
  preferences.favoriteActors.forEach((a) => addUserToken(`actor:${a}`, 2.4))
  preferences.favoriteDirectors.forEach((d) => addUserToken(`director:${d}`, 3.0))
  preferences.preferredLanguages.forEach((l) => addUserToken(`lang:${l}`, 1.2))

  const catalogById = new Map(catalog.map((m) => [m.id, m]))
  for (const [anchorId, strength] of anchorMovies.entries()) {
    const m = catalogById.get(anchorId)
    if (!m) continue
    const tokens = getMovieTokens(m)
    for (const [t, val] of tokens) {
      addUserToken(t, val * strength * 0.7)
    }
  }

  const totalW = Math.max(1, weights.contentWeight + weights.collaborativeWeight)
  const wContent = weights.contentWeight / totalW
  const wCollab = weights.collaborativeWeight / totalW

  const results: RecommendationResult[] = []

  for (const movie of catalog) {
    if (excludedIds.has(movie.id)) continue
    if (preferences.contentPreference === 'movies' && movie.mediaType !== 'movie') continue
    if (preferences.contentPreference === 'tv' && movie.mediaType !== 'tv') continue

    // Content-based score
    const movieTokens = getMovieTokens(movie)
    let sim = cosineSimilarity(userVector, movieTokens)

    // Bonus for duration and language fit
    if (durationMatches(movie.runtime, preferences.preferredDuration)) {
      sim += 0.08
    }
    if (preferences.preferredLanguages.includes(movie.language)) {
      sim += 0.06
    }

    // Penalize discouraged genres
    const hasPenalizedGenre = movie.genres.some((g) => penalizedGenres.has(g))
    if (hasPenalizedGenre) {
      sim *= 0.45
    }

    const contentScore = Math.min(99, Math.max(38, Math.round(45 + sim * 62)))

    // Collaborative filtering score
    let collabHits = 0
    let strongestPeerMovie: Movie | null = null
    let strongestPeerStrength = 0

    for (const [anchorId, strength] of anchorMovies.entries()) {
      if (strength <= 0 || anchorId === movie.id) continue
      const peers = COLLABORATIVE_CLUSTERS[anchorId] ?? []
      const idx = peers.indexOf(movie.id)
      if (idx !== -1) {
        const peerWeight = strength * (1 - idx * 0.12)
        collabHits += peerWeight
        if (peerWeight > strongestPeerStrength) {
          strongestPeerStrength = peerWeight
          strongestPeerMovie = catalogById.get(anchorId) ?? null
        }
      }
    }

    const popularityFallback = (movie.popularity / 100) * 0.45 + (movie.imdbRating / 10) * 0.35
    const rawCollab = Math.min(1, collabHits * 0.35 + popularityFallback * 0.55)
    const collaborativeScore = Math.min(
      99,
      Math.max(40, Math.round((hasPenalizedGenre ? 0.55 : 1) * (35 + rawCollab * 64)))
    )

    let hybridScore = Math.round(wContent * contentScore + wCollab * collaborativeScore)
    // Slight nudge so unwatched titles appear above already-watched ones in For You
    if (watchedIds.has(movie.id)) {
      hybridScore = Math.max(40, hybridScore - 14)
    }

    // Build authentic explanation
    const matchedGenres = movie.genres.filter((g) => preferences.favoriteGenres.includes(g))
    const matchedCast = movie.cast.find((c) =>
      preferences.favoriteActors.some((a) => a.toLowerCase() === c.name.toLowerCase())
    )
    const matchedDirector = preferences.favoriteDirectors.some(
      (d) => d.toLowerCase() === movie.director.toLowerCase()
    )

    let reason = `Critically acclaimed ${movie.genres[0]} (${movie.imdbRating} IMDb) aligned with your taste profile.`
    const reasonTags: string[] = []

    if (strongestPeerMovie && wCollab >= 0.35) {
      reason = `Because you enjoyed ${strongestPeerMovie.title} — viewers with similar taste rated this ${movie.imdbRating}/10.`
      reasonTags.push(`Similar to ${strongestPeerMovie.title}`, 'Collaborative Match')
    } else if (matchedDirector) {
      reason = `Directed by ${movie.director}, one of your favourite filmmakers.`
      reasonTags.push(`Director: ${movie.director}`, ...matchedGenres.slice(0, 1))
    } else if (matchedCast) {
      reason = `Starring ${matchedCast.name}, matching your favourite actors & ${movie.genres[0]} taste.`
      reasonTags.push(`Starring ${matchedCast.name}`, movie.genres[0])
    } else if (matchedGenres.length > 0) {
      reason = `Because you enjoy ${matchedGenres.join(' & ')} with ${movie.moods[0]?.toLowerCase() ?? 'cinematic'} storytelling.`
      reasonTags.push(...matchedGenres.slice(0, 2), movie.moods[0] ?? 'Curated')
    } else if (strongestPeerMovie) {
      reason = `Similar themes and pacing to ${strongestPeerMovie.title}.`
      reasonTags.push(`Similar to ${strongestPeerMovie.title}`)
    } else {
      reasonTags.push('Top Rated', movie.genres[0])
    }

    results.push({
      movie,
      score: Math.min(99, hybridScore),
      contentScore,
      collaborativeScore,
      reason,
      reasonTags,
    })
  }

  return results.sort((a, b) => b.score - a.score)
}

/**
 * Returns the closest catalog titles to a given target using content vector
 * similarity combined with a collaborative cluster peer boost.
 */
export function getSimilarMovies(target: Movie, catalog: Movie[], limit = 6): Movie[] {
  const targetTokens = getMovieTokens(target)
  const peers = new Set(COLLABORATIVE_CLUSTERS[target.id] ?? [])

  return catalog
    .filter((m) => m.id !== target.id)
    .map((m) => {
      const sim = cosineSimilarity(targetTokens, getMovieTokens(m))
      const peerBonus = peers.has(m.id) ? 0.35 : 0
      return { movie: m, score: sim + peerBonus }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.movie)
}

export interface ParsedAiSearch {
  movies: Movie[]
  interpretation: string[]
}

/**
 * Parses natural-language queries (anchor titles, release-year bounds, genre aliases,
 * and mood/twist cues) into ranked catalog matches and transparent query signals.
 */
export function runAiNaturalSearch(query: string, catalog: Movie[]): ParsedAiSearch {
  const q = query.toLowerCase().trim()
  if (!q) {
    return { movies: catalog, interpretation: [] }
  }

  const interpretation: string[] = []
  let candidates = [...catalog]

  // Detect anchor movie
  const anchor = catalog.find((m) => q.includes(m.title.toLowerCase()))
  if (anchor) {
    interpretation.push(`Similar to "${anchor.title}"`)
  }

  // Detect year filter ("after 2015", "before 2010", "2020s", "recent")
  const afterMatch = q.match(/(?:after|since|from)\s+(19\d{2}|20\d{2})/)
  if (afterMatch) {
    const yr = Number(afterMatch[1])
    candidates = candidates.filter((m) => m.releaseYear >= yr)
    interpretation.push(`Released ≥ ${yr}`)
  }
  const beforeMatch = q.match(/(?:before|prior to)\s+(19\d{2}|20\d{2})/)
  if (beforeMatch) {
    const yr = Number(beforeMatch[1])
    candidates = candidates.filter((m) => m.releaseYear <= yr)
    interpretation.push(`Released ≤ ${yr}`)
  }

  // Genre detection
  const genreAliases: Array<[string[], GenreType]> = [
    [['sci-fi', 'scifi', 'science fiction', 'science-fiction', 'space'], 'Sci-Fi'],
    [['thriller', 'psychological', 'suspense'], 'Thriller'],
    [['action', 'fight', 'adrenaline'], 'Action'],
    [['romance', 'romantic', 'love'], 'Romance'],
    [['horror', 'scary', 'terrifying'], 'Horror'],
    [['comedy', 'funny', 'laugh'], 'Comedy'],
    [['drama', 'emotional'], 'Drama'],
    [['mystery', 'detective', 'whodunit', 'twist'], 'Mystery'],
    [['animation', 'animated', 'anime'], 'Animation'],
    [['fantasy', 'magic'], 'Fantasy'],
    [['crime', 'heist', 'gangster'], 'Crime'],
  ]
  const matchedGenres: GenreType[] = []
  for (const [terms, genre] of genreAliases) {
    if (terms.some((t) => q.includes(t))) {
      matchedGenres.push(genre)
    }
  }
  if (matchedGenres.length > 0) {
    interpretation.push(`Genres: ${matchedGenres.join(', ')}`)
  }

  // Mood/attribute detection
  const wantTwist =
    q.includes('unexpected') || q.includes('twist') || q.includes('mind-blowing') || q.includes('mind bending')
  if (wantTwist) interpretation.push('Mind-blowing / plot twists')

  const wantUnderrated = q.includes('underrated') || q.includes('hidden gem')
  if (wantUnderrated) interpretation.push('Hidden gems prioritized')

  const wantHappy = q.includes('happy') || q.includes('feel good') || q.includes('uplifting')
  if (wantHappy) interpretation.push('Happy / uplifting tone')

  // Score candidates
  const scored = candidates
    .map((m) => {
      let score = 0
      const text = `${m.title} ${m.overview} ${m.tagline} ${m.director} ${m.keywords.join(' ')} ${m.cast.map((c) => c.name).join(' ')}`.toLowerCase()

      // Direct text overlap
      const words = q.split(/\s+/).filter((w) => w.length > 2)
      for (const w of words) {
        if (text.includes(w)) score += 2.2
      }

      if (anchor) {
        if (m.id === anchor.id) score += 1
        else {
          const sim = cosineSimilarity(getMovieTokens(anchor), getMovieTokens(m))
          score += sim * 8
          if ((COLLABORATIVE_CLUSTERS[anchor.id] ?? []).includes(m.id)) score += 3
        }
      }

      for (const g of matchedGenres) {
        if (m.genres.includes(g)) score += 4.5
      }

      if (wantTwist && (m.moods.includes('Mind-Blowing') || m.keywords.some((k) => k.includes('twist') || k.includes('time') || k.includes('memory')))) {
        score += 4
      }
      if (wantUnderrated && m.isHiddenGem) score += 4.5
      if (wantHappy && (m.moods.includes('Happy') || m.moods.includes('Romantic'))) score += 3.5

      return { movie: m, score }
    })
    .filter((entry) => entry.score > 0.5 || interpretation.length === 0)
    .sort((a, b) => b.score - a.score)

  return {
    movies: scored.map((s) => s.movie),
    interpretation,
  }
}

export interface TasteDnaSummary {
  genreBreakdown: Array<{ genre: string; percentage: number; count: number }>
  decadeBreakdown: Array<{ decade: string; count: number; avgRating: number }>
  languageBreakdown: Array<{ language: string; count: number; percentage: number }>
  moodBreakdown: Array<{ mood: string; score: number }>
  totalWatched: number
  averageRating: number
  watchlistCount: number
  topGenre: string
  topDecade: string
}

/**
 * Aggregates watch history, ratings, watchlist, and onboarding preferences into
 * genre, decade, language, and mood distributions for the Taste Analytics dashboard.
 */
export function computeTasteDna(catalog: Movie[], signals: UserSignals): TasteDnaSummary {
  const catalogById = new Map(catalog.map((m) => [m.id, m]))
  const engagedIds = new Set<string>([
    ...signals.watchHistory.map((w) => w.movieId),
    ...signals.watchlist,
    ...signals.preferences.favoriteMovieIds,
    ...Object.keys(signals.ratings),
  ])

  const genreCounts = new Map<string, number>()
  const decadeStats = new Map<string, { count: number; ratingSum: number }>()
  const langCounts = new Map<string, number>()
  const moodCounts = new Map<string, number>()

  // Seed slight weight from onboarding preferences so charts are never empty
  for (const g of signals.preferences.favoriteGenres) {
    genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1.5)
  }

  for (const id of engagedIds) {
    const m = catalogById.get(id)
    if (!m) continue
    const ratingBoost = signals.ratings[id] ? signals.ratings[id] / 3 : 1

    for (const g of m.genres) {
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + ratingBoost)
    }

    const decade = `${Math.floor(m.releaseYear / 10) * 10}s`
    const dPrev = decadeStats.get(decade) ?? { count: 0, ratingSum: 0 }
    decadeStats.set(decade, {
      count: dPrev.count + 1,
      ratingSum: dPrev.ratingSum + (signals.ratings[id] ? signals.ratings[id] * 2 : m.imdbRating),
    })

    langCounts.set(m.language, (langCounts.get(m.language) ?? 0) + 1)

    for (const mood of m.moods) {
      moodCounts.set(mood, (moodCounts.get(mood) ?? 0) + 1)
    }
  }

  const totalGenreWeight = Array.from(genreCounts.values()).reduce((a, b) => a + b, 0) || 1
  const genreBreakdown = Array.from(genreCounts.entries())
    .map(([genre, count]) => ({
      genre,
      count: Math.round(count * 10) / 10,
      percentage: Math.round((count / totalGenreWeight) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 6)

  const decadeBreakdown = Array.from(decadeStats.entries())
    .map(([decade, val]) => ({
      decade,
      count: val.count,
      avgRating: Number((val.ratingSum / Math.max(1, val.count)).toFixed(1)),
    }))
    .sort((a, b) => a.decade.localeCompare(b.decade))

  const totalLang = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1
  const languageBreakdown = Array.from(langCounts.entries())
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / totalLang) * 100),
    }))
    .sort((a, b) => b.count - a.count)

  const maxMood = Math.max(1, ...Array.from(moodCounts.values()))
  const moodBreakdown = Array.from(moodCounts.entries())
    .map(([mood, count]) => ({
      mood,
      score: Math.round((count / maxMood) * 100),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)

  const ratingValues = Object.values(signals.ratings)
  const averageRating =
    ratingValues.length > 0
      ? Number((ratingValues.reduce((a, b) => a + b, 0) / ratingValues.length).toFixed(1))
      : 4.5

  return {
    genreBreakdown,
    decadeBreakdown,
    languageBreakdown,
    moodBreakdown,
    totalWatched: signals.watchHistory.length,
    averageRating,
    watchlistCount: signals.watchlist.length,
    topGenre: genreBreakdown[0]?.genre ?? 'Sci-Fi',
    topDecade:
      [...decadeBreakdown].sort((a, b) => b.count - a.count)[0]?.decade ?? '2010s',
  }
}
