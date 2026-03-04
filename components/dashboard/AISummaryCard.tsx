'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { BriefingMode, Birthday } from '@/types'
import type { CalendarEvent } from '@/lib/calendar'
import { cn } from '@/lib/utils'
import { isCalendarConnected, getCalendarTokens, fetchCalendarEvents } from '@/lib/calendar'
import { isDemoMode, demoCalendarEvents, demoBirthdays } from '@/lib/demo-data'

interface AISummaryCardProps {
  summary?: string
  mode: BriefingMode
  todaysBirthdays?: Birthday[]
  upcomingBirthdays?: Birthday[]
}

interface ParsedItem {
  category?: string
  text: string
}

// Parse and format the executive summary
function formatExecutiveSummary(summary: string) {
  // Split by sections (## headers or empty lines followed by text ending with colon)
  const sections: { title?: string; items: ParsedItem[] }[] = []
  let currentSection: { title?: string; items: ParsedItem[] } = { items: [] }

  const lines = summary.split('\n').filter(line => line.trim())

  for (const line of lines) {
    const trimmed = line.trim()

    // Check for markdown headers (## Title)
    if (trimmed.startsWith('## ')) {
      if (currentSection.items.length > 0 || currentSection.title) {
        sections.push(currentSection)
      }
      currentSection = { title: trimmed.replace(/^#+\s*/, ''), items: [] }
    }
    // Check for section headers (e.g., "Today's Schedule" or "Key Headlines")
    else if (trimmed.match(/^[A-Z].*:$/)) {
      if (currentSection.items.length > 0 || currentSection.title) {
        sections.push(currentSection)
      }
      currentSection = { title: trimmed.replace(/:$/, ''), items: [] }
    }
    // Check for bullet points
    else if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
      // Clean up markdown formatting (**text** -> text)
      let cleaned = trimmed
        .replace(/^[•\-*]\s*/, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .trim()

      // Check for category prefix (e.g., "Markets:", "Tech:", "Global:")
      const categoryMatch = cleaned.match(/^([A-Za-z\s]+):\s*(.+)$/)
      if (categoryMatch) {
        currentSection.items.push({
          category: categoryMatch[1],
          text: categoryMatch[2],
        })
      } else {
        currentSection.items.push({ text: cleaned })
      }
    }
    // Regular text
    else {
      const cleaned = trimmed.replace(/\*\*([^*]+)\*\*/g, '$1')
      currentSection.items.push({ text: cleaned })
    }
  }

  // Push the last section
  if (currentSection.items.length > 0 || currentSection.title) {
    sections.push(currentSection)
  }

  return sections
}

export function AISummaryCard({ summary, mode, todaysBirthdays = [], upcomingBirthdays = [] }: AISummaryCardProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [todayEvents, setTodayEvents] = useState<CalendarEvent[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([])
  const isDemo = isDemoMode()

  // Load calendar events
  useEffect(() => {
    const loadCalendarEvents = async () => {
      if (isDemo) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const todayEvts = demoCalendarEvents.filter(e => {
          const start = new Date(e.start)
          return start >= today && start < tomorrow
        })
        const upcomingEvts = demoCalendarEvents.filter(e => {
          const start = new Date(e.start)
          return start >= tomorrow
        })
        setTodayEvents(todayEvts)
        setUpcomingEvents(upcomingEvts.slice(0, 3))
        return
      }

      if (!isCalendarConnected()) return

      const now = new Date()
      const endOfWeek = new Date(now)
      endOfWeek.setDate(endOfWeek.getDate() + 7)

      const result = await fetchCalendarEvents({
        timeMin: now.toISOString(),
        timeMax: endOfWeek.toISOString(),
        maxResults: 10,
      })

      if (!result.error) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const todayEvts = result.events.filter(e => {
          const start = new Date(e.start)
          return start >= today && start < tomorrow
        })
        const upcomingEvts = result.events.filter(e => {
          const start = new Date(e.start)
          return start >= tomorrow
        })
        setTodayEvents(todayEvts)
        setUpcomingEvents(upcomingEvts.slice(0, 3))
      }
    }

    loadCalendarEvents()
  }, [isDemo])

  const title = mode === 'morning' ? 'Morning Briefing' : 'Evening Briefing'
  const sections = summary ? formatExecutiveSummary(summary) : []

  // Get birthdays to display
  const displayBirthdays = isDemo ? demoBirthdays : todaysBirthdays
  const displayUpcomingBirthdays = isDemo ? demoBirthdays.slice(1) : upcomingBirthdays

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">
              {mode === 'morning' ? '🌅' : '🌙'}
            </span>
            <CardTitle className="text-lg">{title}</CardTitle>
            <Badge variant="secondary" className="text-xs">
              <SparklesIcon className="size-3 mr-1" />
              AI
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-muted-foreground"
          >
            <ChevronIcon
              className={cn(
                'size-4 transition-transform',
                isExpanded && 'rotate-180'
              )}
            />
          </Button>
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="space-y-5">
          {/* Today's Schedule */}
          {todayEvents.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-[var(--card-title)] uppercase tracking-wide">
                Today's Schedule
              </h4>
              <div className="space-y-1.5">
                {todayEvents.map((event) => {
                  const start = new Date(event.start)
                  const time = event.isAllDay
                    ? 'All day'
                    : start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                  return (
                    <p key={event.id} className="text-sm text-[var(--card-text)]">
                      <span className="font-medium">{time}</span> — {event.title}
                      {event.location && <span className="text-[var(--card-muted)]"> ({event.location})</span>}
                    </p>
                  )
                })}
              </div>
            </div>
          )}

          {/* Birthdays */}
          {displayBirthdays.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-[var(--card-title)] uppercase tracking-wide">
                Birthdays Today
              </h4>
              <div className="space-y-1">
                {displayBirthdays.map((birthday) => (
                  <p key={birthday.id} className="text-sm text-[var(--card-text)]">
                    🎂 {birthday.name}
                    {birthday.year && (
                      <span className="text-[var(--card-muted)]">
                        {' '}turns {new Date().getFullYear() - birthday.year}
                      </span>
                    )}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* News Headlines */}
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              {section.title && (
                <h4 className="text-sm font-semibold text-[var(--card-title)] uppercase tracking-wide">
                  {section.title}
                </h4>
              )}
              <div className="space-y-2">
                {section.items.map((item, itemIdx) => (
                  <p
                    key={itemIdx}
                    className="text-sm text-[var(--card-text)] leading-relaxed"
                  >
                    {item.category ? (
                      <>
                        <span className="font-semibold">{item.category}:</span>{' '}
                        {item.text}
                      </>
                    ) : (
                      item.text
                    )}
                  </p>
                ))}
              </div>
            </div>
          ))}

          {/* Upcoming This Week */}
          {(upcomingEvents.length > 0 || displayUpcomingBirthdays.length > 0) && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-[var(--card-title)] uppercase tracking-wide">
                Coming Up
              </h4>
              <div className="space-y-1">
                {upcomingEvents.map((event) => {
                  const start = new Date(event.start)
                  const day = start.toLocaleDateString([], { weekday: 'short' })
                  return (
                    <p key={event.id} className="text-sm text-[var(--card-text)]">
                      <span className="font-medium">{day}</span> — {event.title}
                    </p>
                  )
                })}
                {displayUpcomingBirthdays.slice(0, 2).map((birthday) => (
                  <p key={birthday.id} className="text-sm text-[var(--card-text)]">
                    <span className="font-medium">
                      {new Date(`2024-${birthday.date}`).toLocaleDateString([], { weekday: 'short' })}
                    </span>
                    {' '}— {birthday.name}'s birthday
                  </p>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  )
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
