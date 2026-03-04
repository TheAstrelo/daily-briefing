import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { BriefingMode } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Get time-appropriate greeting
export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

// Determine default briefing mode based on time
export function getDefaultBriefingMode(): BriefingMode {
  const hour = new Date().getHours()
  return hour < 14 ? 'morning' : 'evening'
}

// Format date to YYYY-MM-DD
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

// Format date to MM-DD (for birthdays)
export function formatMonthDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}-${day}`
}

// Calculate reading time (words per minute)
export function calculateReadTime(text: string, wpm: number = 200): number {
  const wordCount = text.trim().split(/\s+/).length
  return Math.ceil(wordCount / wpm)
}

// Format relative time (e.g., "2 hours ago")
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`

  return date.toLocaleDateString()
}

// Get days until next birthday
export function getDaysUntilBirthday(monthDay: string): number {
  const [month, day] = monthDay.split('-').map(Number)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const birthdayThisYear = new Date(today.getFullYear(), month - 1, day)
  birthdayThisYear.setHours(0, 0, 0, 0)

  if (birthdayThisYear < today) {
    birthdayThisYear.setFullYear(today.getFullYear() + 1)
  }

  const diffTime = birthdayThisYear.getTime() - today.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

// Calculate age from birth year
export function calculateAge(birthYear: number): number {
  const today = new Date()
  return today.getFullYear() - birthYear
}

// Simple encryption for localStorage (not cryptographically secure, just obfuscation)
export function encryptString(str: string): string {
  return btoa(encodeURIComponent(str))
}

export function decryptString(str: string): string {
  try {
    return decodeURIComponent(atob(str))
  } catch {
    return ''
  }
}

// Check if market is open (US Eastern)
export function getMarketStatus(): 'open' | 'closed' | 'pre-market' | 'after-hours' {
  const now = new Date()
  const utcHour = now.getUTCHours()
  const utcMin = now.getUTCMinutes()
  const day = now.getUTCDay()

  // Weekend check
  if (day === 0 || day === 6) return 'closed'

  // Convert to ET (UTC-5, not accounting for DST for simplicity)
  const etHour = (utcHour - 5 + 24) % 24
  const etTime = etHour * 60 + utcMin

  const preMarketStart = 4 * 60 // 4:00 AM ET
  const marketOpen = 9 * 60 + 30 // 9:30 AM ET
  const marketClose = 16 * 60 // 4:00 PM ET
  const afterHoursEnd = 20 * 60 // 8:00 PM ET

  if (etTime >= marketOpen && etTime < marketClose) return 'open'
  if (etTime >= preMarketStart && etTime < marketOpen) return 'pre-market'
  if (etTime >= marketClose && etTime < afterHoursEnd) return 'after-hours'

  return 'closed'
}

// Mood emoji map
export const moodEmojis = {
  great: '😄',
  good: '🙂',
  okay: '😐',
  bad: '😔',
  terrible: '😢',
} as const
