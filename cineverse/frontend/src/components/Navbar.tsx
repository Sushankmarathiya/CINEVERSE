import {
  Bookmark,
  Dices,
  GitCompareArrows,
  Menu,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import { SearchBar } from './SearchBar'

interface NavbarProps {
  onToggleMobileMenu: () => void
}

/** Sticky top navigation bar housing brand navigation, AI search, and quick tools. */
export function Navbar({ onToggleMobileMenu }: NavbarProps) {
  const {
    activePage,
    setActivePage,
    watchlist,
    profile,
    surpriseMe,
    setCompareOpen,
    setOnboardingOpen,
  } = useCineverse()

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#08090D]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile drawer toggle + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#11131A] text-white lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] font-display text-sm font-bold tracking-tight text-white">
              C
            </span>
            <div className="hidden sm:block">
              <span className="font-display text-lg font-bold tracking-[0.12em] text-white">
                CINEVERSE
              </span>
            </div>
          </button>
        </div>

        {/* Center: Search Bar */}
        <SearchBar className="flex-1 max-w-xl" />

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={surpriseMe}
            title="Surprise Me — Smart Pick"
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#11131A] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#E50914]/60 hover:bg-[#171A24] md:inline-flex"
          >
            <Dices className="h-3.5 w-3.5 text-[#FF5C5C]" />
            <span>Surprise Me</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            title="Compare Two Titles"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#11131A] text-[#A1A1AA] transition hover:border-white/25 hover:text-white sm:flex"
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            title="Calibrate Taste Preferences"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#11131A] px-3 text-xs font-medium text-[#A1A1AA] transition hover:border-white/25 hover:text-white xl:inline-flex"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Taste Setup</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('watchlist')}
            className={`relative flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
              activePage === 'watchlist'
                ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                : 'border-white/10 bg-[#11131A] text-white hover:border-white/25'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Watchlist</span>
            <span className="rounded-full bg-[#E50914] px-1.5 py-0.2 text-[10px] font-bold text-white">
              {watchlist.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('for-you')}
            className={`hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition lg:inline-flex ${
              activePage === 'for-you'
                ? 'bg-[#E50914] text-white'
                : 'border border-white/10 bg-[#11131A] text-[#FF5C5C] hover:border-[#E50914]/50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>For You</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('profile')}
            title="User Profile"
            className={`flex h-9 items-center gap-2 rounded-full border pl-1.5 pr-3 text-xs font-medium transition ${
              activePage === 'profile'
                ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                : 'border-white/10 bg-[#11131A] text-white hover:border-white/25'
            }`}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#E50914] to-[#991B1B] text-[11px] font-bold text-white">
              {profile.username.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden sm:inline">{profile.username}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
