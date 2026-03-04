'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useWeather, WEATHER_MOODS, type WeatherMood } from '@/components/providers/WeatherProvider'
import { isDemoMode } from '@/lib/demo-data'

interface WeatherData {
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  weatherCode: number
  isDay: boolean
  high: number
  low: number
}

const weatherDescriptions: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mainly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Foggy', icon: '🌫️' },
  48: { label: 'Rime fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌧️' },
  53: { label: 'Drizzle', icon: '🌧️' },
  55: { label: 'Dense drizzle', icon: '🌧️' },
  61: { label: 'Light rain', icon: '🌧️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  71: { label: 'Light snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '🌨️' },
  75: { label: 'Heavy snow', icon: '🌨️' },
  77: { label: 'Snow grains', icon: '🌨️' },
  80: { label: 'Light showers', icon: '🌦️' },
  81: { label: 'Showers', icon: '🌦️' },
  82: { label: 'Heavy showers', icon: '🌦️' },
  85: { label: 'Snow showers', icon: '🌨️' },
  86: { label: 'Heavy snow showers', icon: '🌨️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️' },
  99: { label: 'Thunderstorm with heavy hail', icon: '⛈️' },
}

function getWeatherInfo(code: number, isDay: boolean) {
  const info = weatherDescriptions[code] || { label: 'Unknown', icon: '🌡️' }
  // At night, use moon for clear skies
  if (!isDay && code <= 1) {
    return { ...info, icon: '🌙' }
  }
  return info
}

const WEATHER_ICONS: Record<WeatherMood, string> = {
  clear: '☀️',
  'partly-cloudy': '⛅',
  cloudy: '☁️',
  rainy: '🌧️',
  stormy: '⛈️',
  snowy: '🌨️',
  foggy: '🌫️',
}

export function WeatherSection() {
  const { weather: globalWeather, setDemoMood } = useWeather()
  const isDemo = isDemoMode()

  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [location, setLocation] = useState<string>('')
  const [loading, setLoading] = useState(!isDemo) // Don't show loading in demo mode
  const [error, setError] = useState<string | null>(null)

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      // Fetch weather data from Open-Meteo (free, no API key needed)
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      )

      if (!response.ok) throw new Error('Failed to fetch weather')

      const data = await response.json()

      setWeather({
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        weatherCode: data.current.weather_code,
        isDay: data.current.is_day === 1,
        high: Math.round(data.daily.temperature_2m_max[0]),
        low: Math.round(data.daily.temperature_2m_min[0]),
      })

      // Try to get location name via reverse geocoding
      try {
        const geoResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
        )
        const geoData = await geoResponse.json()
        setLocation(geoData.address?.city || geoData.address?.town || geoData.address?.village || 'Your Location')
      } catch {
        setLocation('Your Location')
      }

      setError(null)
    } catch (err) {
      setError('Failed to load weather')
      console.error('Weather fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fallback: Get location from IP address (works with VPN)
  const fetchLocationFromIP = async (): Promise<boolean> => {
    try {
      const response = await fetch('https://ipapi.co/json/')
      if (!response.ok) throw new Error('IP location failed')
      const data = await response.json()
      if (data.latitude && data.longitude) {
        setLocation(data.city || data.region || 'Your Location')
        await fetchWeather(data.latitude, data.longitude)
        return true
      }
    } catch (err) {
      console.error('IP geolocation fallback failed:', err)
    }
    return false
  }

  const requestLocation = () => {
    setLoading(true)
    setError(null)

    if (!navigator.geolocation) {
      fetchLocationFromIP().then(success => {
        if (!success) {
          setError('Geolocation not supported')
          setLoading(false)
        }
      })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(position.coords.latitude, position.coords.longitude)
      },
      async (err) => {
        console.error('Geolocation error:', err.code, err.message)
        // Try IP-based fallback on timeout or unavailable
        if (err.code === 2 || err.code === 3) {
          console.log('Trying IP-based location fallback...')
          const success = await fetchLocationFromIP()
          if (success) return
        }
        // Show error if all methods fail
        const errorMessages: Record<number, string> = {
          1: 'Location permission denied',
          2: 'Location unavailable',
          3: 'Location timed out',
        }
        setError(errorMessages[err.code] || 'Failed to get location')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  useEffect(() => {
    // In demo mode, use demo weather data
    if (isDemo) {
      setWeather({
        temperature: 22,
        feelsLike: 21,
        humidity: 45,
        windSpeed: 12,
        weatherCode: 0, // Clear
        isDay: true,
        high: 25,
        low: 18,
      })
      setLocation('San Francisco')
      setLoading(false)
      return
    }

    // Try to get cached location first
    const cached = localStorage.getItem('weatherLocation')
    if (cached) {
      const { lat, lon, timestamp } = JSON.parse(cached)
      // Use cache if less than 30 minutes old
      if (Date.now() - timestamp < 30 * 60 * 1000) {
        fetchWeather(lat, lon)
        return
      }
    }
    requestLocation()
  }, [isDemo])

  // Save location to cache when we get it
  useEffect(() => {
    if (weather && !loading) {
      navigator.geolocation?.getCurrentPosition((pos) => {
        localStorage.setItem('weatherLocation', JSON.stringify({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          timestamp: Date.now(),
        }))
      })
    }
  }, [weather, loading])

  if (loading && !isDemo) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-6 rounded" />
            <Skeleton className="h-5 w-24" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Skeleton className="h-12 w-20" />
            <Skeleton className="h-8 w-32" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error && !isDemo) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌡️</span>
            <CardTitle className="text-lg">Weather</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--card-muted)] mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={requestLocation}>
            Enable Location
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!weather && !isDemo) return null

  // Use demo weather info if in demo mode and weather hasn't loaded yet
  const displayWeather = weather || {
    temperature: 22,
    feelsLike: 21,
    humidity: 45,
    windSpeed: 12,
    weatherCode: 0,
    isDay: true,
    high: 25,
    low: 18,
  }

  const weatherInfo = getWeatherInfo(displayWeather.weatherCode, displayWeather.isDay)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{weatherInfo.icon}</span>
            <CardTitle className="text-lg">{location || 'San Francisco'}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-4xl font-light">{displayWeather.temperature}°</div>
            <div className="text-sm text-[var(--card-muted)]">
              {weatherInfo.label}
            </div>
          </div>
          <div className="text-right text-sm space-y-1">
            <div className="text-[var(--card-muted)]">
              H: {displayWeather.high}° L: {displayWeather.low}°
            </div>
            <div className="text-[var(--card-muted)]">
              Feels like {displayWeather.feelsLike}°
            </div>
            <div className="text-[var(--card-muted)]">
              Humidity {displayWeather.humidity}%
            </div>
          </div>
        </div>

        {/* Demo Mode Weather Switcher */}
        {isDemo && (
          <div className="mt-4 pt-3 border-t border-[var(--card-border)]">
            <div className="text-xs text-[var(--card-muted)] mb-2">Demo: Change Weather</div>
            <div className="flex flex-wrap gap-1">
              {WEATHER_MOODS.map((mood) => (
                <Button
                  key={mood}
                  variant={globalWeather.mood === mood ? 'default' : 'ghost'}
                  size="sm"
                  className="px-2 py-1 text-xs h-auto"
                  onClick={() => setDemoMood(mood)}
                >
                  {WEATHER_ICONS[mood]}
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
