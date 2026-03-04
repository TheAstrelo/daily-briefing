'use client'

import { AISummaryCard } from '@/components/dashboard'
import { WeatherSection } from '@/components/briefing/WeatherSection'
import { QuoteCard } from '@/components/briefing/QuoteCard'
import { CalendarSection } from '@/components/briefing/CalendarSection'
import { NewsSection } from '@/components/briefing/NewsSection'
import { StockSection } from '@/components/briefing/StockSection'
import { BirthdaySection } from '@/components/briefing/BirthdaySection'
import { Button } from '@/components/ui/button'
import { useBriefing } from '@/hooks/useBriefing'

export default function Home() {
  const {
    data,
    mode,
    isLoading,
    isDemo,
    error,
    refresh,
  } = useBriefing()

  if (error) {
    return (
      <div className="min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-center gap-4 py-12 bg-white/[0.08] backdrop-blur-sm rounded-xl">
            <p className="text-destructive">Error: {error}</p>
            <Button onClick={refresh} variant="outline">
              Retry
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Demo Mode Banner */}
        {isDemo && (
          <div className="bg-amber-500/90 text-amber-950 px-4 py-2 rounded-lg text-sm text-center backdrop-blur-sm">
            <strong>Demo Mode</strong> — Showing sample data. Configure API keys in{' '}
            <a href="/settings" className="underline font-medium">Settings</a> to use live data.
          </div>
        )}

        {/* Morning/Evening Briefing - Full Width */}
        <AISummaryCard
          summary={data.news.summary}
          mode={mode}
          todaysBirthdays={data.todaysBirthdays}
          upcomingBirthdays={data.upcomingBirthdays}
        />

        {/* Weather + Quote - 2 Column Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <WeatherSection />
          <QuoteCard quote={data.quote} loading={isLoading} />
        </div>

        {/* Calendar - Full Width */}
        <CalendarSection loading={isLoading} />

        {/* News Section - Full Width */}
        <NewsSection
          techNews={data.news.tech}
          worldNews={data.news.world}
          summary={data.news.summary}
          loading={isLoading}
        />

        {/* Stocks + Birthdays - 2 Column Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <StockSection stocks={data.stocks} loading={isLoading} />
          <BirthdaySection
            todaysBirthdays={data.todaysBirthdays}
            upcomingBirthdays={data.upcomingBirthdays}
            loading={isLoading}
          />
        </div>
      </div>
    </div>
  )
}
