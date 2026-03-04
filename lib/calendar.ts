import { encryptString, decryptString } from './utils'

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  location?: string
  start: string
  end: string
  isAllDay: boolean
  colorId?: string
  htmlLink?: string
  meetLink?: string
  attendees?: { email: string; status: string }[]
}

export interface CalendarTokens {
  access_token: string
  refresh_token: string
  expires_at: number
  email: string
}

const STORAGE_KEY = 'googleCalendarTokens'

// Save tokens to localStorage (encrypted)
export function saveCalendarTokens(tokens: {
  access_token: string
  refresh_token: string
  expires_in: number
  email: string
}) {
  const data: CalendarTokens = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: Date.now() + tokens.expires_in * 1000,
    email: tokens.email,
  }
  localStorage.setItem(STORAGE_KEY, encryptString(JSON.stringify(data)))
}

// Get tokens from localStorage
export function getCalendarTokens(): CalendarTokens | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return null

  try {
    return JSON.parse(decryptString(stored))
  } catch {
    return null
  }
}

// Clear tokens (disconnect)
export function clearCalendarTokens() {
  localStorage.removeItem(STORAGE_KEY)
}

// Check if connected
export function isCalendarConnected(): boolean {
  return getCalendarTokens() !== null
}

// Get valid access token (refreshes if needed)
export async function getValidAccessToken(): Promise<string | null> {
  const tokens = getCalendarTokens()
  if (!tokens) return null

  // Check if token is expired (with 5 min buffer)
  if (Date.now() > tokens.expires_at - 5 * 60 * 1000) {
    // Token expired, refresh it
    try {
      const response = await fetch('/api/auth/google', {
        headers: { 'x-refresh-token': tokens.refresh_token },
      })

      if (!response.ok) {
        // Refresh failed, clear tokens
        clearCalendarTokens()
        return null
      }

      const newTokens = await response.json()

      // Update stored tokens
      saveCalendarTokens({
        access_token: newTokens.access_token,
        refresh_token: tokens.refresh_token, // Keep the same refresh token
        expires_in: newTokens.expires_in,
        email: tokens.email,
      })

      return newTokens.access_token
    } catch {
      clearCalendarTokens()
      return null
    }
  }

  return tokens.access_token
}

// Fetch calendar events
export async function fetchCalendarEvents(options?: {
  timeMin?: string
  timeMax?: string
  maxResults?: number
}): Promise<{ events: CalendarEvent[]; error?: string }> {
  const accessToken = await getValidAccessToken()

  if (!accessToken) {
    return { events: [], error: 'Not connected to Google Calendar' }
  }

  const params = new URLSearchParams()
  if (options?.timeMin) params.set('timeMin', options.timeMin)
  if (options?.timeMax) params.set('timeMax', options.timeMax)
  if (options?.maxResults) params.set('maxResults', options.maxResults.toString())

  try {
    const response = await fetch(`/api/calendar?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!response.ok) {
      const error = await response.json()
      if (error.code === 'TOKEN_EXPIRED') {
        clearCalendarTokens()
        return { events: [], error: 'Session expired. Please reconnect.' }
      }
      return { events: [], error: error.error || 'Failed to fetch events' }
    }

    const data = await response.json()
    return { events: data.events }
  } catch (error) {
    console.error('Calendar fetch error:', error)
    return { events: [], error: 'Failed to fetch calendar events' }
  }
}

// Get today's events
export async function getTodayEvents(): Promise<{ events: CalendarEvent[]; error?: string }> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  return fetchCalendarEvents({
    timeMin: today.toISOString(),
    timeMax: tomorrow.toISOString(),
  })
}

// Get upcoming events (next 7 days)
export async function getUpcomingEvents(): Promise<{ events: CalendarEvent[]; error?: string }> {
  const now = new Date()
  const nextWeek = new Date(now)
  nextWeek.setDate(nextWeek.getDate() + 7)

  return fetchCalendarEvents({
    timeMin: now.toISOString(),
    timeMax: nextWeek.toISOString(),
  })
}
