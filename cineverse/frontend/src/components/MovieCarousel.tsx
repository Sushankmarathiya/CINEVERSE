import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Movie } from '../types/movie'
import { MovieCard } from './MovieCard'

interface MovieCarouselItem {
  movie: Movie
  matchScore?: number
  reason?: string
}

interface MovieCarouselProps {
  title: string
  subtitle?: string
  items: MovieCarouselItem[]
  onSeeAll?: () => void
}

/** Horizontally scrollable movie row with smooth prev/next controls and optional "Explore all" link. */
export function MovieCarousel({ title, subtitle, items, onSeeAll }: MovieCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const offset = Math.max(320, el.clientWidth * 0.78)
    el.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: 'smooth',
    })
  }

  if (items.length === 0) return null

  return (
    <section className="relative">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-[#A1A1AA] sm:text-sm">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="mr-1 text-xs font-medium text-[#A1A1AA] transition hover:text-white"
            >
              Explore all
            </button>
          )}
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label={`Scroll ${title} left`}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#11131A] text-white/80 transition hover:border-white/25 hover:text-white sm:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label={`Scroll ${title} right`}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#11131A] text-white/80 transition hover:border-white/25 hover:text-white sm:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
      >
        {items.map((item) => (
          <div key={item.movie.id} className="shrink-0">
            <MovieCard
              movie={item.movie}
              matchScore={item.matchScore}
              reason={item.reason}
              compact
            />
          </div>
        ))}
      </div>
    </section>
  )
}
