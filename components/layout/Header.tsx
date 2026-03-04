'use client'

import Link from 'next/link'
import { useTimeTheme } from '@/components/providers'
import { getGreeting } from '@/lib/utils'

export function Header() {
  const { isEvening } = useTimeTheme()
  const greeting = getGreeting()

  const today = new Date()
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <header className="relative z-50 w-full pt-6 pb-4">
      <div className="container px-4 mx-auto max-w-5xl">
        {/* Masthead */}
        <div className="text-center mb-2">
          <h1
            className="text-3xl sm:text-4xl font-light tracking-wide"
            style={{
              color: isEvening ? 'rgba(255,255,255,0.95)' : 'rgba(45,42,38,0.9)',
              textShadow: isEvening
                ? '0 2px 10px rgba(0,0,0,0.3)'
                : '0 1px 3px rgba(255,255,255,0.8)',
            }}
          >
            {greeting}
          </h1>
          <p
            className="text-sm tracking-widest uppercase mt-1"
            style={{
              color: isEvening ? 'rgba(255,255,255,0.7)' : 'rgba(45,42,38,0.6)',
              textShadow: isEvening
                ? '0 1px 4px rgba(0,0,0,0.2)'
                : '0 1px 2px rgba(255,255,255,0.6)',
            }}
          >
            {formattedDate}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex items-center justify-center gap-6 mt-3">
          <Link
            href="/"
            className="text-sm font-medium tracking-wide transition-all hover:opacity-70"
            style={{
              color: isEvening ? 'rgba(255,255,255,0.85)' : 'rgba(45,42,38,0.75)',
            }}
          >
            Dashboard
          </Link>
          <span
            style={{
              color: isEvening ? 'rgba(255,255,255,0.3)' : 'rgba(45,42,38,0.25)',
            }}
          >
            |
          </span>
          <Link
            href="/settings"
            className="text-sm font-medium tracking-wide transition-all hover:opacity-70"
            style={{
              color: isEvening ? 'rgba(255,255,255,0.85)' : 'rgba(45,42,38,0.75)',
            }}
          >
            Settings
          </Link>
        </nav>
      </div>
    </header>
  )
}
