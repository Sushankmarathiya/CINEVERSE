import { useState } from 'react'
import { Film } from 'lucide-react'
import type { Movie } from '../types/movie'

interface CinematicImageProps {
  movie: Movie
  variant: 'poster' | 'backdrop'
  className?: string
  priority?: boolean
}

/**
 * Displays a movie poster or backdrop image with a radial-gradient editorial fallback
 * derived from the title's color palette when remote artwork is loading or unavailable.
 */
export function CinematicImage({
  movie,
  variant,
  className = '',
  priority = false,
}: CinematicImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  const src = variant === 'poster' ? movie.posterUrl : movie.backdropUrl
  const [c1, c2, c3] = movie.palette

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 25% 20%, ${c1}55 0%, ${c2}88 48%, ${c3} 100%)`,
      }}
    >
      {/* Editorial Fallback Layer */}
      <div className="absolute inset-0 flex flex-col justify-between p-4 text-white/90">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/50">
          <span>{movie.mediaType === 'tv' ? 'Series' : 'Feature'}</span>
          <span>{movie.releaseYear}</span>
        </div>
        <div className="my-auto flex flex-col items-center text-center opacity-70">
          <Film className="mb-2 h-6 w-6 text-white/40" />
          <p className="font-display text-sm font-semibold tracking-tight line-clamp-2">
            {movie.title}
          </p>
        </div>
        <div className="text-[10px] uppercase tracking-widest text-white/40 truncate">
          {movie.director}
        </div>
      </div>

      {/* Verified High-Res Artwork */}
      {!failed && src && (
        <img
          src={src}
          alt={movie.title}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`relative z-10 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  )
}
