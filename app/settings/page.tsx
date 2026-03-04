'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { encryptString, decryptString } from '@/lib/utils'
import {
  saveCalendarTokens,
  getCalendarTokens,
  clearCalendarTokens,
  isCalendarConnected,
} from '@/lib/calendar'
import type { UserSettings } from '@/types'

const DEFAULT_SETTINGS: UserSettings = {
  id: 'settings',
  stockWatchlist: ['AAPL', 'GOOGL', 'MSFT'],
  preferredSources: [],
  theme: 'system',
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS)
  const [newsApiKey, setNewsApiKey] = useState('')
  const [alphaVantageKey, setAlphaVantageKey] = useState('')
  const [openaiKey, setOpenaiKey] = useState('')
  const [newStock, setNewStock] = useState('')
  const [saved, setSaved] = useState(false)
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [calendarEmail, setCalendarEmail] = useState('')
  const [calendarMessage, setCalendarMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Handle OAuth callback and load settings
  useEffect(() => {
    // Check for OAuth tokens in URL hash
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.substring(1)
      const tokensMatch = hash.match(/tokens=([^&]+)/)

      if (tokensMatch) {
        try {
          const tokens = JSON.parse(decodeURIComponent(tokensMatch[1]))
          saveCalendarTokens(tokens)
          setCalendarConnected(true)
          setCalendarEmail(tokens.email || '')
          setCalendarMessage({ type: 'success', text: 'Google Calendar connected successfully!' })

          // Clear the hash
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
        } catch (err) {
          console.error('Failed to parse OAuth tokens:', err)
          setCalendarMessage({ type: 'error', text: 'Failed to save calendar credentials' })
        }
      }
    }

    // Check for auth errors in query params
    const params = new URLSearchParams(window.location.search)
    const authError = params.get('auth_error')
    if (authError) {
      const errorMessages: Record<string, string> = {
        access_denied: 'Calendar access was denied',
        no_code: 'OAuth authorization failed',
        token_exchange_failed: 'Failed to complete authentication',
        server_error: 'Server error during authentication',
      }
      setCalendarMessage({ type: 'error', text: errorMessages[authError] || 'Authentication failed' })

      // Clear the query params
      window.history.replaceState(null, '', window.location.pathname)
    }

    // Check existing calendar connection
    if (isCalendarConnected()) {
      setCalendarConnected(true)
      const tokens = getCalendarTokens()
      if (tokens?.email) setCalendarEmail(tokens.email)
    }

    // Load other settings
    const stored = localStorage.getItem('userSettings')
    if (stored) {
      const parsed = JSON.parse(stored) as UserSettings
      setSettings(parsed)
      if (parsed.newsApiKey) setNewsApiKey(decryptString(parsed.newsApiKey))
      if (parsed.alphaVantageKey) setAlphaVantageKey(decryptString(parsed.alphaVantageKey))
      if (parsed.openaiKey) setOpenaiKey(decryptString(parsed.openaiKey))
    }
  }, [])

  const saveSettings = () => {
    const toSave: UserSettings = {
      ...settings,
      newsApiKey: newsApiKey ? encryptString(newsApiKey) : undefined,
      alphaVantageKey: alphaVantageKey ? encryptString(alphaVantageKey) : undefined,
      openaiKey: openaiKey ? encryptString(openaiKey) : undefined,
    }
    localStorage.setItem('userSettings', JSON.stringify(toSave))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const addStock = () => {
    const symbol = newStock.trim().toUpperCase()
    if (symbol && !settings.stockWatchlist.includes(symbol)) {
      setSettings(prev => ({
        ...prev,
        stockWatchlist: [...prev.stockWatchlist, symbol],
      }))
      setNewStock('')
    }
  }

  const removeStock = (symbol: string) => {
    setSettings(prev => ({
      ...prev,
      stockWatchlist: prev.stockWatchlist.filter(s => s !== symbol),
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your Daily Briefing preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>API Keys</CardTitle>
          <CardDescription>
            Enter your API keys to enable external data sources. Keys are encrypted before storage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newsApiKey">NewsAPI Key</Label>
            <Input
              id="newsApiKey"
              type="password"
              placeholder="Enter your NewsAPI key"
              value={newsApiKey}
              onChange={(e) => setNewsApiKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Get your free key at{' '}
              <a
                href="https://newsapi.org/register"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                newsapi.org
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="alphaVantageKey">Alpha Vantage Key</Label>
            <Input
              id="alphaVantageKey"
              type="password"
              placeholder="Enter your Alpha Vantage key"
              value={alphaVantageKey}
              onChange={(e) => setAlphaVantageKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Get your free key at{' '}
              <a
                href="https://www.alphavantage.co/support/#api-key"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                alphavantage.co
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="openaiKey">OpenAI Key</Label>
            <Input
              id="openaiKey"
              type="password"
              placeholder="Enter your OpenAI API key"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Get your key at{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                platform.openai.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Google Calendar</CardTitle>
          <CardDescription>
            Connect your Google Calendar to see events in your daily briefing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {calendarMessage && (
            <div
              className={`text-sm p-2 rounded ${
                calendarMessage.type === 'success'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {calendarMessage.text}
            </div>
          )}

          {calendarConnected ? (
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Connected
                  </Badge>
                  {calendarEmail && (
                    <span className="text-sm text-muted-foreground">{calendarEmail}</span>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  clearCalendarTokens()
                  setCalendarConnected(false)
                  setCalendarEmail('')
                  setCalendarMessage({ type: 'success', text: 'Calendar disconnected' })
                }}
              >
                Disconnect
              </Button>
            </div>
          ) : (
            <div>
              <Button
                onClick={() => {
                  window.location.href = '/api/auth/google'
                }}
                variant="outline"
              >
                Connect Google Calendar
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                We only request read-only access to your calendar events.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stock Watchlist</CardTitle>
          <CardDescription>
            Add stock symbols to track in your daily briefing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter stock symbol (e.g., TSLA)"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && addStock()}
              className="max-w-xs"
            />
            <Button onClick={addStock} variant="secondary">
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {settings.stockWatchlist.map((symbol) => (
              <Badge
                key={symbol}
                variant="secondary"
                className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => removeStock(symbol)}
              >
                {symbol} &times;
              </Badge>
            ))}
          </div>

          {settings.stockWatchlist.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No stocks in your watchlist. Add some above.
            </p>
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end gap-4">
        {saved && (
          <span className="text-sm text-green-600 self-center">
            Settings saved!
          </span>
        )}
        <Button onClick={saveSettings}>
          Save Settings
        </Button>
      </div>
    </div>
  )
}
