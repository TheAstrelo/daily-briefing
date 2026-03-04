// Birthday types
export interface Birthday {
  id?: number;
  name: string;
  date: string; // MM-DD format for recurring
  year?: number; // Birth year (optional)
  notes?: string;
  category: 'family' | 'friend' | 'work' | 'other';
}

// Journal types
export type Mood = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

export interface JournalEntry {
  id?: number;
  date: string; // YYYY-MM-DD
  content: string;
  mood?: Mood;
  createdAt: Date;
}

// Habit types
export interface Habit {
  id?: number;
  name: string;
  icon?: string;
  createdAt: Date;
}

export interface HabitLog {
  id?: number;
  habitId: number;
  date: string; // YYYY-MM-DD
  completed: boolean;
}

// Settings types
export type Theme = 'light' | 'dark' | 'system';

export interface UserSettings {
  id: 'settings';
  newsApiKey?: string;
  alphaVantageKey?: string;
  openaiKey?: string;
  stockWatchlist: string[];
  preferredSources: string[];
  theme: Theme;
}

// News types
export interface Article {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage?: string;
}

export interface NewsResponse {
  articles: Article[];
  summary?: string;
}

// Stock types
export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  volume: number;
  latestTradingDay: string;
}

export interface StocksResponse {
  quotes: StockQuote[];
  marketStatus: 'open' | 'closed' | 'pre-market' | 'after-hours';
}

// Quote types
export interface DailyQuote {
  quote: string;
  author: string;
  date: string;
}

// Briefing mode
export type BriefingMode = 'morning' | 'evening';

// Cache types
export interface CacheEntry {
  id?: number;
  key: string;
  data: unknown;
  expiresAt: Date;
}
