import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const accessToken = request.headers.get('Authorization')?.replace('Bearer ', '')

  if (!accessToken) {
    return NextResponse.json({ error: 'No access token provided' }, { status: 401 })
  }

  // Get query parameters for date range
  const searchParams = request.nextUrl.searchParams
  const timeMin = searchParams.get('timeMin') || new Date().toISOString()
  const timeMax = searchParams.get('timeMax') || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const maxResults = searchParams.get('maxResults') || '50'

  try {
    // Fetch calendar list first to get all calendars
    const calendarsResponse = await fetch(
      'https://www.googleapis.com/calendar/v3/users/me/calendarList',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!calendarsResponse.ok) {
      if (calendarsResponse.status === 401) {
        return NextResponse.json({ error: 'Token expired', code: 'TOKEN_EXPIRED' }, { status: 401 })
      }
      throw new Error('Failed to fetch calendars')
    }

    const calendarsData = await calendarsResponse.json()
    const calendars = calendarsData.items || []

    // Fetch events from primary calendar
    const eventsResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
        new URLSearchParams({
          timeMin,
          timeMax,
          maxResults,
          singleEvents: 'true',
          orderBy: 'startTime',
        }),
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!eventsResponse.ok) {
      if (eventsResponse.status === 401) {
        return NextResponse.json({ error: 'Token expired', code: 'TOKEN_EXPIRED' }, { status: 401 })
      }
      throw new Error('Failed to fetch events')
    }

    const eventsData = await eventsResponse.json()

    // Transform events to a simpler format
    const events = (eventsData.items || []).map((event: {
      id: string
      summary?: string
      description?: string
      location?: string
      start?: { dateTime?: string; date?: string }
      end?: { dateTime?: string; date?: string }
      colorId?: string
      htmlLink?: string
      hangoutLink?: string
      attendees?: { email: string; responseStatus: string }[]
    }) => ({
      id: event.id,
      title: event.summary || '(No title)',
      description: event.description,
      location: event.location,
      start: event.start?.dateTime || event.start?.date,
      end: event.end?.dateTime || event.end?.date,
      isAllDay: !event.start?.dateTime,
      colorId: event.colorId,
      htmlLink: event.htmlLink,
      meetLink: event.hangoutLink,
      attendees: event.attendees?.map((a) => ({
        email: a.email,
        status: a.responseStatus,
      })),
    }))

    return NextResponse.json({
      events,
      calendars: calendars.map((cal: { id: string; summary: string; backgroundColor: string; primary?: boolean }) => ({
        id: cal.id,
        name: cal.summary,
        color: cal.backgroundColor,
        primary: cal.primary,
      })),
    })
  } catch (error) {
    console.error('Calendar API error:', error)
    return NextResponse.json({ error: 'Failed to fetch calendar events' }, { status: 500 })
  }
}
