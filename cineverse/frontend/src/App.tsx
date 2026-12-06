import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CompareModal } from './components/CompareModal'
import { MovieDetailsModal } from './components/MovieDetailsModal'
import { Navbar } from './components/Navbar'
import { OnboardingModal } from './components/OnboardingModal'
import { Sidebar } from './components/Sidebar'
import { ToastContainer } from './components/ToastContainer'
import { TrailerModal } from './components/TrailerModal'
import { CineverseProvider, useCineverse } from './context/CineverseContext'
import { DiscoverPage } from './pages/DiscoverPage'
import { ForYouPage } from './pages/ForYouPage'
import { HomePage } from './pages/HomePage'
import { MoodDiscoveryPage } from './pages/MoodDiscoveryPage'
import { MovieDetailsPage } from './pages/MovieDetailsPage'
import { ProfilePage } from './pages/ProfilePage'
import { TasteAnalyticsPage } from './pages/TasteAnalyticsPage'
import { WatchlistPage } from './pages/WatchlistPage'

/** Renders the active page inside the persistent navbar + sidebar layout and global modals. */
function CineverseShell() {
  const { activePage } = useCineverse()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />
      case 'discover':
        return <DiscoverPage />
      case 'movies':
        return <DiscoverPage lockedMediaType="movie" />
      case 'tv':
        return <DiscoverPage lockedMediaType="tv" />
      case 'details':
        return <MovieDetailsPage />
      case 'watchlist':
        return <WatchlistPage key="watchlist-tab" initialTab="watchlist" />
      case 'recent':
        return <WatchlistPage key="history-tab" initialTab="history" />
      case 'for-you':
        return <ForYouPage />
      case 'mood':
        return <MoodDiscoveryPage />
      case 'profile':
        return <ProfilePage />
      case 'analytics':
        return <TasteAnalyticsPage />
      default:
        return <HomePage />
    }
  }

  return (
    <div className="min-h-screen bg-[#08090D] text-white">
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen(true)} />

      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1 px-4 pt-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MovieDetailsModal />
      <TrailerModal />
      <OnboardingModal />
      <CompareModal />
      <ToastContainer />
    </div>
  )
}

/** Root application component wrapping the shell in CineverseProvider. */
export default function App() {
  return (
    <CineverseProvider>
      <CineverseShell />
    </CineverseProvider>
  )
}
