'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import type { Article, StockQuote, Birthday, DailyQuote, BriefingMode } from '@/types'
import { fetchNews, fetchStocks, summarizeArticles, fetchDailyQuote } from '@/lib/api-clients'
import { getTodaysBirthdays, getUpcomingBirthdays, getCached, setCache } from '@/lib/db'
import { useLocalStorage } from './useLocalStorage'
import { getDefaultBriefingMode, formatDate } from '@/lib/utils'
import {
  isDemoMode,
  demoTechNews,
  demoWorldNews,
  demoStocks,
  demoQuote,
  demoSummary,
  demoBirthdays,
} from '@/lib/demo-data'

interface BriefingData {
  news: {
    tech: Article[]
    world: Article[]
    summary?: string
  }
  stocks: StockQuote[]
  todaysBirthdays: Birthday[]
  upcomingBirthdays: Birthday[]
  quote: DailyQuote | null
}

interface UseBriefingReturn {
  data: BriefingData
  mode: BriefingMode
  setMode: (mode: BriefingMode) => void
  isLoading: boolean
  isDemo: boolean
  error: string | null
  lastUpdated: Date | null
  refresh: () => Promise<void>
}

export function useBriefing(): UseBriefingReturn {
  const [mode, setMode] = useLocalStorage<BriefingMode>('briefingMode', getDefaultBriefingMode())
  const [isLoading, setIsLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const [news, setNews] = useState<BriefingData['news']>({ tech: [], world: [] })
  const [stocks, setStocks] = useState<StockQuote[]>([])
  const [quote, setQuote] = useState<DailyQuote | null>(null)

  // Use Dexie live queries for birthdays
  const todaysBirthdays = useLiveQuery(() => getTodaysBirthdays(), []) ?? []
  const upcomingBirthdays = useLiveQuery(() => getUpcomingBirthdays(7), []) ?? []

  // Get stock watchlist from settings
  const [settings] = useLocalStorage('userSettings', {
    stockWatchlist: ['AAPL', 'GOOGL', 'MSFT'],
  })

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    // Check if we're in demo mode
    const demoMode = isDemoMode()
    setIsDemo(demoMode)

    if (demoMode) {
      // Use demo data
      setNews({
        tech: demoTechNews,
        world: demoWorldNews,
        summary: demoSummary,
      })
      setStocks(demoStocks)
      setQuote(demoQuote)
      setLastUpdated(new Date())
      setIsLoading(false)
      return
    }

    try {
      // Cache key includes date and mode so morning/evening get separate articles
      const today = formatDate(new Date())
      const newsCacheKey = `news_data_${today}_${mode}`

      // Check cache first
      const cachedNews = await getCached<BriefingData['news']>(newsCacheKey)
      const cachedStocks = await getCached<StockQuote[]>('stock_data')

      // Fetch news (or use cache)
      let techNews: Article[] = []
      let worldNews: Article[] = []

      if (cachedNews) {
        techNews = cachedNews.tech
        worldNews = cachedNews.world
      } else {
        try {
          [techNews, worldNews] = await Promise.all([
            fetchNews('technology'),
            fetchNews('general'),
          ])
          await setCache(newsCacheKey, { tech: techNews, world: worldNews }, 60)
        } catch (e) {
          console.warn('Failed to fetch news:', e)
        }
      }

      // Generate summary if we have news and OpenAI key
      let summary: string | undefined
      const userSettings = JSON.parse(localStorage.getItem('userSettings') || '{}')
      if (userSettings.openaiKey && (techNews.length > 0 || worldNews.length > 0)) {
        try {
          const articlesToSummarize = [...techNews.slice(0, 3), ...worldNews.slice(0, 3)]
            .map(a => ({ title: a.title, description: a.description }))
          summary = await summarizeArticles(articlesToSummarize, mode)
        } catch (e) {
          console.warn('Failed to summarize:', e)
        }
      }

      setNews({ tech: techNews, world: worldNews, summary })

      // Fetch stocks (or use cache)
      if (cachedStocks) {
        setStocks(cachedStocks)
      } else if (settings.stockWatchlist?.length > 0) {
        try {
          const stockData = await fetchStocks(settings.stockWatchlist)
          setStocks(stockData)
          await setCache('stock_data', stockData, 5) // 5 min cache for stocks
        } catch (e) {
          console.warn('Failed to fetch stocks:', e)
        }
      }

      // Fetch quote
      try {
        const dailyQuote = await fetchDailyQuote()
        setQuote(dailyQuote)
      } catch (e) {
        console.warn('Failed to fetch quote:', e)
      }

      setLastUpdated(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }, [mode, settings.stockWatchlist])

  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Auto-refresh stocks every 5 minutes when market is open
  useEffect(() => {
    const interval = setInterval(() => {
      const hour = new Date().getHours()
      const day = new Date().getDay()
      // Roughly market hours check
      if (day > 0 && day < 6 && hour >= 9 && hour < 16) {
        if (settings.stockWatchlist?.length > 0) {
          fetchStocks(settings.stockWatchlist)
            .then(setStocks)
            .catch(console.warn)
        }
      }
    }, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [settings.stockWatchlist])

  return {
    data: {
      news,
      stocks,
      todaysBirthdays: isDemo ? demoBirthdays : todaysBirthdays,
      upcomingBirthdays: isDemo ? demoBirthdays.slice(1) : upcomingBirthdays,
      quote,
    },
    mode,
    setMode,
    isLoading,
    isDemo,
    error,
    lastUpdated,
    refresh: fetchData,
  }
}
