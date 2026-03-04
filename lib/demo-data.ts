import type { Article, StockQuote, DailyQuote, Birthday } from '@/types'
import type { CalendarEvent } from './calendar'

// Check if demo mode is enabled
export function isDemoMode(): boolean {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
  }
  // Also enable demo mode if no API keys are configured
  const settings = localStorage.getItem('userSettings')
  if (!settings) return true

  const parsed = JSON.parse(settings)
  const hasApiKeys = parsed.newsApiKey || parsed.alphaVantageKey

  return process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !hasApiKeys
}

// Demo news articles
export const demoTechNews: Article[] = [
  {
    title: 'AI Assistants Revolutionize Software Development Workflows',
    description: 'New AI-powered coding assistants are transforming how developers write and review code, with studies showing up to 40% productivity improvements.',
    source: 'TechCrunch',
    url: '#',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Next.js 16 Introduces Revolutionary Server Components',
    description: 'The latest release brings significant performance improvements and a new approach to building React applications.',
    source: 'Vercel Blog',
    url: '#',
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Cloud Computing Costs Drop as Competition Intensifies',
    description: 'Major cloud providers announce pricing cuts across compute and storage services, making cloud infrastructure more accessible.',
    source: 'The Verge',
    url: '#',
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'TypeScript 6.0 Beta Released with Enhanced Type Inference',
    description: 'Microsoft announces the beta release of TypeScript 6.0, featuring improved type inference and faster compilation times.',
    source: 'Microsoft Dev Blog',
    url: '#',
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
]

export const demoWorldNews: Article[] = [
  {
    title: 'Global Climate Summit Reaches Historic Agreement',
    description: 'World leaders commit to ambitious emissions targets in landmark international accord.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Space Tourism Industry Sees Record Growth',
    description: 'Multiple companies report surge in bookings as commercial spaceflight becomes more accessible.',
    source: 'BBC News',
    url: '#',
    publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Global Economy Shows Signs of Recovery',
    description: 'International markets respond positively to new economic indicators suggesting sustained growth.',
    source: 'Financial Times',
    url: '#',
    publishedAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
  },
]

// Demo stocks
export const demoStocks: StockQuote[] = [
  {
    symbol: 'AAPL',
    price: 187.45,
    change: 2.34,
    changePercent: 1.26,
    high: 188.12,
    low: 184.89,
    open: 185.11,
    previousClose: 185.11,
    volume: 52348900,
    latestTradingDay: new Date().toISOString().split('T')[0],
  },
  {
    symbol: 'GOOGL',
    price: 141.28,
    change: -0.87,
    changePercent: -0.61,
    high: 142.56,
    low: 140.23,
    open: 142.15,
    previousClose: 142.15,
    volume: 18234500,
    latestTradingDay: new Date().toISOString().split('T')[0],
  },
  {
    symbol: 'MSFT',
    price: 378.92,
    change: 4.56,
    changePercent: 1.22,
    high: 380.15,
    low: 374.28,
    open: 374.36,
    previousClose: 374.36,
    volume: 22156700,
    latestTradingDay: new Date().toISOString().split('T')[0],
  },
  {
    symbol: 'TSLA',
    price: 245.67,
    change: -3.21,
    changePercent: -1.29,
    high: 251.34,
    low: 243.89,
    open: 248.88,
    previousClose: 248.88,
    volume: 89234100,
    latestTradingDay: new Date().toISOString().split('T')[0],
  },
]

// Demo quote
export const demoQuote: DailyQuote = {
  quote: 'The only way to do great work is to love what you do.',
  author: 'Steve Jobs',
  date: new Date().toISOString().split('T')[0],
}

// Demo calendar events
export const demoCalendarEvents: CalendarEvent[] = [
  {
    id: 'demo-1',
    title: 'Team Standup',
    start: new Date(new Date().setHours(9, 0, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(9, 30, 0, 0)).toISOString(),
    isAllDay: false,
    meetLink: 'https://meet.google.com/demo',
  },
  {
    id: 'demo-2',
    title: 'Project Review',
    start: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(15, 0, 0, 0)).toISOString(),
    isAllDay: false,
    location: 'Conference Room A',
  },
  {
    id: 'demo-3',
    title: 'Client Call',
    start: new Date(new Date().setHours(16, 30, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(17, 0, 0, 0)).toISOString(),
    isAllDay: false,
    meetLink: 'https://meet.google.com/demo',
  },
  {
    id: 'demo-4',
    title: 'Sprint Planning',
    start: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    end: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
    isAllDay: false,
  },
  {
    id: 'demo-5',
    title: 'Design Review',
    start: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    end: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000).toISOString(),
    isAllDay: false,
  },
]

// Demo birthdays
export const demoBirthdays: Birthday[] = [
  {
    id: 1,
    name: 'Alex Johnson',
    date: new Date().toISOString().slice(5, 10).replace('-', '-'),
    category: 'friend',
    year: 1990,
  },
  {
    id: 2,
    name: 'Sarah Chen',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(5, 10),
    category: 'work',
    year: 1988,
  },
]

// Demo AI summary - Professional executive briefing
export const demoSummary = `Key Headlines:
• Tech: AI coding assistants are transforming developer workflows with 40% productivity gains reported across enterprise teams. Next.js 16 and TypeScript 6.0 releases bring significant performance improvements.
• Markets: Tech sector shows resilience — Apple (+1.26%) and Microsoft (+1.22%) trading higher while Tesla faces some pressure (-1.29%).
• Global: International climate summit reaches historic emissions agreement, signaling renewed cooperation among world leaders.
• Business: Cloud computing costs continue to decline as major providers compete for enterprise contracts, benefiting startups and established companies alike.`
