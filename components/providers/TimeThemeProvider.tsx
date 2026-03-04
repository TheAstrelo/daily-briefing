'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type TimePeriod = 'morning' | 'evening'

interface TimeThemeContextValue {
  timePeriod: TimePeriod
  isEvening: boolean
}

const TimeThemeContext = createContext<TimeThemeContextValue | undefined>(undefined)

function getTimePeriod(): TimePeriod {
  const hour = new Date().getHours()
  // Morning: 6 AM - 6 PM (6-17)
  // Evening: 6 PM - 6 AM (18-5)
  return hour >= 6 && hour < 18 ? 'morning' : 'evening'
}

interface TimeThemeProviderProps {
  children: ReactNode
}

export function TimeThemeProvider({ children }: TimeThemeProviderProps) {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('morning')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setTimePeriod(getTimePeriod())

    // Check every minute for time changes
    const interval = setInterval(() => {
      setTimePeriod(getTimePeriod())
    }, 60 * 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const root = document.documentElement
    if (timePeriod === 'evening') {
      root.classList.add('time-evening')
    } else {
      root.classList.remove('time-evening')
    }
  }, [timePeriod, mounted])

  // Prevent hydration mismatch by not rendering time-specific content until mounted
  const value: TimeThemeContextValue = {
    timePeriod: mounted ? timePeriod : 'morning',
    isEvening: mounted ? timePeriod === 'evening' : false,
  }

  return (
    <TimeThemeContext.Provider value={value}>
      {children}
    </TimeThemeContext.Provider>
  )
}

export function useTimeTheme() {
  const context = useContext(TimeThemeContext)
  if (context === undefined) {
    throw new Error('useTimeTheme must be used within a TimeThemeProvider')
  }
  return context
}
