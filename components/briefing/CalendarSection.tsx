'use client'

import { useEffect, useState } from 'react'
import { BriefingCard } from './BriefingCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  isCalendarConnected,
  getCalendarTokens,
  fetchCalendarEvents,
  type CalendarEvent,
} from '@/lib/calendar'
import { formatRelativeTime } from '@/lib/utils'
import { isDemoMode, demoCalendarEvents } from '@/lib/demo-data'

interface CalendarSectionProps {
  loading?: boolean
}

export function CalendarSection({ loading: externalLoading }: CalendarSectionProps) {
  const [connected, setConnected] = useState(false)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState<string>('')
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    const checkConnection = () => {
      // Check if we're in demo mode
      if (isDemoMode()) {
        setIsDemo(true)
        setConnected(true)
        setEvents(demoCalendarEvents)
        setEmail('demo@example.com')
        setLoading(false)
        return
      }

      const isConnected = isCalendarConnected()
      setConnected(isConnected)

      if (isConnected) {
        const tokens = getCalendarTokens()
        if (tokens?.email) setEmail(tokens.email)
        loadEvents()
      } else {
        setLoading(false)
      }
    }

    checkConnection()
  }, [])

  const loadEvents = async () => {
    setLoading(true)
    setError(null)

    // Get today's events and upcoming
    const now = new Date()
    const endOfWeek = new Date(now)
    endOfWeek.setDate(endOfWeek.getDate() + 7)

    const result = await fetchCalendarEvents({
      timeMin: now.toISOString(),
      timeMax: endOfWeek.toISOString(),
      maxResults: 15,
    })

    if (result.error) {
      setError(result.error)
      if (result.error.includes('reconnect') || result.error.includes('connected')) {
        setConnected(false)
      }
    } else {
      setEvents(result.events)
    }

    setLoading(false)
  }

  const handleConnect = () => {
    window.location.href = '/api/auth/google'
  }

  // Not connected state
  if (!connected && !loading) {
    return (
      <BriefingCard
        title="Calendar"
        icon="📅"
        description="Your upcoming events"
        loading={externalLoading}
      >
        <div className="text-center py-4">
          <p className="text-sm text-[var(--card-muted)] mb-4">
            Connect your Google Calendar to see your events
          </p>
          <Button onClick={handleConnect} variant="outline" size="sm">
            Connect Google Calendar
          </Button>
        </div>
      </BriefingCard>
    )
  }

  // Separate today's events from upcoming
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayEvents = events.filter((e) => {
    const start = new Date(e.start)
    return start >= today && start < tomorrow
  })

  const upcomingEvents = events.filter((e) => {
    const start = new Date(e.start)
    return start >= tomorrow
  })

  return (
    <BriefingCard
      title="Calendar"
      icon="📅"
      description={email ? `${email}` : 'Your upcoming events'}
      loading={loading || externalLoading}
    >
      {error && (
        <div className="text-sm text-red-500 mb-3">{error}</div>
      )}

      {/* Today's Events */}
      {todayEvents.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            <span>Today</span>
            <Badge variant="secondary" className="text-xs">
              {todayEvents.length}
            </Badge>
          </h4>
          <div className="space-y-2">
            {todayEvents.map((event) => (
              <EventItem key={event.id} event={event} />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2">Upcoming</h4>
          <div className="space-y-2">
            {upcomingEvents.slice(0, 5).map((event) => (
              <EventItem key={event.id} event={event} showDate />
            ))}
          </div>
        </div>
      )}

      {/* No events */}
      {!loading && todayEvents.length === 0 && upcomingEvents.length === 0 && !error && (
        <p className="text-sm text-[var(--card-muted)]">
          No upcoming events in the next 7 days.
        </p>
      )}

      {/* Refresh button */}
      {connected && !loading && (
        <Button
          variant="ghost"
          size="sm"
          onClick={loadEvents}
          className="w-full mt-2 text-[var(--card-muted)]"
        >
          Refresh
        </Button>
      )}
    </BriefingCard>
  )
}

function EventItem({ event, showDate = false }: { event: CalendarEvent; showDate?: boolean }) {
  const startDate = new Date(event.start)
  const endDate = new Date(event.end)

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  }

  const timeDisplay = event.isAllDay
    ? 'All day'
    : `${formatTime(startDate)} - ${formatTime(endDate)}`

  return (
    <div className="p-2 border border-[var(--card-inner-border)] rounded-lg bg-[var(--card-inner-bg)] hover:bg-[var(--card-inner-hover)] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate">{event.title}</div>
          <div className="flex items-center gap-2 mt-1 text-xs text-[var(--card-muted)]">
            {showDate && <span>{formatDate(startDate)}</span>}
            <span>{timeDisplay}</span>
          </div>
          {event.location && (
            <div className="text-xs text-[var(--card-muted)] mt-1 truncate">
              📍 {event.location}
            </div>
          )}
        </div>
        {event.meetLink && (
          <a
            href={event.meetLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-500 hover:text-blue-600 whitespace-nowrap"
          >
            Join
          </a>
        )}
      </div>
    </div>
  )
}
