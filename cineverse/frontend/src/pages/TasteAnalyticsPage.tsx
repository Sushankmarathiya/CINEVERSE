import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, Dna, Sparkles } from 'lucide-react'
import { useCineverse } from '../context/CineverseContext'

const DNA_COLORS = ['#E50914', '#FF5C5C', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B']

/** Interactive Taste DNA dashboard visualizing genre, mood, decade, and language charts via Recharts. */
export function TasteAnalyticsPage() {
  const { tasteDna, setActivePage, setOnboardingOpen } = useCineverse()

  return (
    <div className="space-y-8 pb-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5C5C]">
            <BarChart3 className="h-3.5 w-3.5" />
            Personal Insights
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Taste DNA & Viewing Analytics
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Calculated live from your watched history, ratings, watchlist, and preference signals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnboardingOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#11131A] px-4 py-2 text-xs font-medium text-white hover:border-white/30"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FF5C5C]" />
          Recalibrate Preferences
        </button>
      </div>

      {/* Taste DNA Breakdown Banner */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#FF5C5C]">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Your Taste DNA</h2>
              <p className="text-xs text-[#A1A1AA]">
                Dominant affinity: <strong className="text-white">{tasteDna.topGenre}</strong> ·
                Peak era: <strong className="text-white">{tasteDna.topDecade}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('for-you')}
            className="text-xs font-medium text-[#FF5C5C] hover:underline"
          >
            See matching recommendations →
          </button>
        </div>

        {/* Stacked DNA Spectrum Bar */}
        <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-[#08090D]">
          {tasteDna.genreBreakdown.map((item, idx) => (
            <div
              key={item.genre}
              title={`${item.genre}: ${item.percentage}%`}
              style={{
                width: `${Math.max(4, item.percentage)}%`,
                backgroundColor: DNA_COLORS[idx % DNA_COLORS.length],
              }}
              className="h-full transition-all duration-500"
            />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tasteDna.genreBreakdown.map((item, idx) => (
            <div
              key={item.genre}
              className="rounded-2xl border border-white/[0.06] bg-[#08090D]/70 p-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: DNA_COLORS[idx % DNA_COLORS.length] }}
                />
                <span className="truncate text-xs font-medium text-[#A1A1AA]">{item.genre}</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {item.percentage}%
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most Watched Genres */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Most Watched & Preferred Genres
          </h3>
          <p className="mb-4 text-xs text-[#A1A1AA]">
            Weighted by watch history, ratings, and saved titles
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={tasteDna.genreBreakdown}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#A1A1AA" fontSize={11} unit="%" />
                <YAxis dataKey="genre" type="category" stroke="#FFFFFF" fontSize={12} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#08090D',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="percentage" radius={[0, 8, 8, 0]}>
                  {tasteDna.genreBreakdown.map((entry, idx) => (
                    <Cell key={entry.genre} fill={DNA_COLORS[idx % DNA_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Mood Profile Radar */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Mood & Tone Footprint
          </h3>
          <p className="mb-4 text-xs text-[#A1A1AA]">
            Emotional signatures across your library
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={tasteDna.moodBreakdown}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="mood" stroke="#D4D4D8" fontSize={11} />
                <Radar
                  name="Affinity"
                  dataKey="score"
                  stroke="#E50914"
                  fill="#E50914"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#08090D',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Favourite Decades */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Favourite Decades
          </h3>
          <p className="mb-4 text-xs text-[#A1A1AA]">
            Release eras represented in your watched & saved collection
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tasteDna.decadeBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="decade" stroke="#A1A1AA" fontSize={12} />
                <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#08090D',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" name="Titles" fill="#E50914" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Preferred Languages */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#11131A] p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Preferred Languages
          </h3>
          <p className="mb-4 text-xs text-[#A1A1AA]">
            International cinema distribution across your history
          </p>
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tasteDna.languageBreakdown}
                    dataKey="count"
                    nameKey="language"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {tasteDna.languageBreakdown.map((entry, idx) => (
                      <Cell key={entry.language} fill={DNA_COLORS[idx % DNA_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#08090D',
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {tasteDna.languageBreakdown.map((lang, idx) => (
                <div key={lang.language} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: DNA_COLORS[idx % DNA_COLORS.length] }}
                    />
                    <span className="text-white">{lang.language}</span>
                  </div>
                  <span className="font-semibold text-[#A1A1AA]">{lang.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
