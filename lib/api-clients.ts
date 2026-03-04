import type { Article, StockQuote, DailyQuote, UserSettings } from '@/types'
import { decryptString } from './utils'

// Helper to get settings from localStorage
function getSettings(): Partial<UserSettings> {
  if (typeof window === 'undefined') return {}
  try {
    const stored = localStorage.getItem('userSettings')
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

// News API client
export async function fetchNews(category: string = 'technology'): Promise<Article[]> {
  const settings = getSettings()
  const apiKey = settings.newsApiKey ? decryptString(settings.newsApiKey) : ''

  if (!apiKey) {
    console.warn('News API key not configured')
    return []
  }

  const response = await fetch(`/api/news?category=${category}`, {
    headers: {
      'x-news-api-key': apiKey,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch news')
  }
  const data = await response.json()
  return data.articles
}

// Stock API client
export async function fetchStocks(symbols: string[]): Promise<StockQuote[]> {
  if (symbols.length === 0) return []

  const settings = getSettings()
  const apiKey = settings.alphaVantageKey ? decryptString(settings.alphaVantageKey) : ''

  if (!apiKey) {
    console.warn('Alpha Vantage API key not configured')
    return []
  }

  const response = await fetch(`/api/stocks?symbols=${symbols.join(',')}`, {
    headers: {
      'x-alphavantage-api-key': apiKey,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch stocks')
  }
  const data = await response.json()
  return data.quotes
}

// Summarize API client
export async function summarizeArticles(
  articles: { title: string; description: string }[],
  mode: 'morning' | 'evening' = 'morning'
): Promise<string> {
  const settings = getSettings()
  const apiKey = settings.openaiKey ? decryptString(settings.openaiKey) : ''

  if (!apiKey) {
    throw new Error('OpenAI API key not configured')
  }

  const response = await fetch('/api/summarize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-openai-api-key': apiKey,
    },
    body: JSON.stringify({
      articles,
      prompt: mode === 'morning'
        ? 'Provide a brief morning briefing summary of these news articles in 3-5 bullet points. Focus on key developments and what readers should know to start their day.'
        : 'Provide an evening wrap-up of these news articles in 3-5 bullet points. Summarize the day\'s key events and their significance.',
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to summarize articles')
  }

  const data = await response.json()
  return data.summary
}

// Quote API client (ZenQuotes)
export async function fetchDailyQuote(): Promise<DailyQuote> {
  const today = new Date().toISOString().split('T')[0]

  // Try to get cached quote first
  const cached = localStorage.getItem('dailyQuote')
  if (cached) {
    const parsed = JSON.parse(cached)
    if (parsed.date === today) {
      return parsed
    }
  }

  try {
    // ZenQuotes API via proxy to avoid CORS
    const response = await fetch('https://zenquotes.io/api/today')
    if (!response.ok) {
      throw new Error('Failed to fetch quote')
    }

    const data = await response.json()
    const quote: DailyQuote = {
      quote: data[0]?.q || 'Stay curious and keep learning.',
      author: data[0]?.a || 'Unknown',
      date: today,
    }

    localStorage.setItem('dailyQuote', JSON.stringify(quote))
    return quote
  } catch {
    // Fallback quote if API fails
    const fallbackQuote: DailyQuote = {
      quote: 'The only way to do great work is to love what you do.',
      author: 'Steve Jobs',
      date: today,
    }
    localStorage.setItem('dailyQuote', JSON.stringify(fallbackQuote))
    return fallbackQuote
  }
}
