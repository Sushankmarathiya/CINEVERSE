import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Bookmark,
  Compass,
  Film,
  HeartHandshake,
  History,
  Home,
  SlidersHorizontal,
  Sparkles,
  Tv,
  User,
  X,
} from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'
import type { PageId } from '../types/movie'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

const NAV_GROUPS: Array<{
  label: string
  items: Array<{ id: PageId; label: string; icon: typeof Home }>
}> = [
  {
    label: 'Browse',
    items: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'discover', label: 'Discover', icon: Compass },
      { id: 'movies', label: 'Movies', icon: Film },
      { id: 'tv', label: 'TV Shows', icon: Tv },
    ],
  },
  {
    label: 'AI Personalization',
    items: [
      { id: 'for-you', label: 'For You', icon: Sparkles },
      { id: 'mood', label: 'Mood Discovery', icon: HeartHandshake },
      { id: 'analytics', label: 'Taste Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Library',
    items: [
      { id: 'watchlist', label: 'My Watchlist', icon: Bookmark },
      { id: 'recent', label: 'Recently Watched', icon: History },
      { id: 'profile', label: 'Profile', icon: User },
    ],
  },
]

/** Shared navigation menu and Taste DNA card rendered inside desktop and mobile sidebars. */
function SidebarContent({ onSelect }: { onSelect?: () => void }) {
  const { activePage, setActivePage, setOnboardingOpen, tasteDna } = useCineverse()

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]/70">
              {group.label}
            </p>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const active = activePage === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id)
                      onSelect?.()
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-[#E50914] text-white'
                        : 'text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Bottom Taste DNA Summary Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Taste DNA
          </span>
          <span className="rounded-full bg-[#E50914]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FF5C5C]">
            {tasteDna.topGenre}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-[#A1A1AA]">
          {tasteDna.totalWatched} watched · {tasteDna.watchlistCount} saved
        </p>
        <button
          type="button"
          onClick={() => {
            setOnboardingOpen(true)
            onSelect?.()
          }}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-white transition hover:border-white/25 hover:bg-white/[0.08]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Recalibrate Preferences
        </button>
      </div>
    </div>
  )
}

/** Responsive navigation sidebar: sticky on desktop and slide-over drawer on mobile. */
export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/[0.08] bg-[#08090D] lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto no-scrollbar">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-68 flex-col border-r border-white/10 bg-[#08090D]"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <span className="font-display text-base font-bold tracking-[0.12em] text-white">
                  CINEVERSE
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent onSelect={onCloseMobile} />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
