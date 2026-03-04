'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { isDemoMode } from '@/lib/demo-data'

export type WeatherMood =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rainy'
  | 'stormy'
  | 'snowy'
  | 'foggy'

export const WEATHER_MOODS: WeatherMood[] = [
  'clear',
  'partly-cloudy',
  'cloudy',
  'rainy',
  'stormy',
  'snowy',
  'foggy',
]

export interface WeatherState {
  mood: WeatherMood
  temperature: number
  weatherCode: number
  isDay: boolean
  loading: boolean
  error: string | null
  isDemo: boolean
}

interface WeatherContextType {
  weather: WeatherState
  refreshWeather: () => void
  setDemoMood: (mood: WeatherMood) => void
}

const defaultWeather: WeatherState = {
  mood: 'clear',
  temperature: 20,
  weatherCode: 0,
  isDay: true,
  loading: true,
  error: null,
  isDemo: false,
}

const WeatherContext = createContext<WeatherContextType>({
  weather: defaultWeather,
  refreshWeather: () => {},
  setDemoMood: () => {},
})

// Map weather codes to mood
function getWeatherMood(code: number): WeatherMood {
  // Clear
  if (code === 0) return 'clear'

  // Partly cloudy
  if (code >= 1 && code <= 2) return 'partly-cloudy'

  // Cloudy/Overcast
  if (code === 3) return 'cloudy'

  // Foggy
  if (code >= 45 && code <= 48) return 'foggy'

  // Drizzle/Rain
  if (code >= 51 && code <= 67) return 'rainy'

  // Snow
  if (code >= 71 && code <= 77) return 'snowy'

  // Rain showers
  if (code >= 80 && code <= 82) return 'rainy'

  // Snow showers
  if (code >= 85 && code <= 86) return 'snowy'

  // Thunderstorm
  if (code >= 95 && code <= 99) return 'stormy'

  return 'clear'
}

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<WeatherState>(defaultWeather)

  // Demo mode: allow manual weather switching
  const setDemoMood = (mood: WeatherMood) => {
    if (weather.isDemo) {
      setWeather(prev => ({ ...prev, mood }))
    }
  }

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`
      )

      if (!response.ok) throw new Error('Failed to fetch weather')

      const data = await response.json()
      const weatherCode = data.current.weather_code

      setWeather({
        mood: getWeatherMood(weatherCode),
        temperature: Math.round(data.current.temperature_2m),
        weatherCode,
        isDay: data.current.is_day === 1,
        loading: false,
        error: null,
        isDemo: false,
      })

      // Cache location
      localStorage.setItem('weatherCache', JSON.stringify({
        lat,
        lon,
        timestamp: Date.now(),
      }))
    } catch (err) {
      console.error('Weather fetch error:', err)
      setWeather(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load weather',
      }))
    }
  }

  // Fallback: Get location from IP address (works with VPN)
  const fetchLocationFromIP = async () => {
    try {
      const response = await fetch('https://ipapi.co/json/')
      if (!response.ok) throw new Error('IP location failed')
      const data = await response.json()
      if (data.latitude && data.longitude) {
        console.log('Using IP-based location:', data.city, data.country_name)
        fetchWeather(data.latitude, data.longitude)
        return true
      }
    } catch (err) {
      console.error('IP geolocation fallback failed:', err)
    }
    return false
  }

  const requestLocation = () => {
    if (!navigator.geolocation) {
      // Try IP fallback if no geolocation support
      fetchLocationFromIP().then(success => {
        if (!success) {
          setWeather(prev => ({
            ...prev,
            loading: false,
            mood: 'clear',
            error: 'Geolocation not supported',
          }))
        }
      })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(position.coords.latitude, position.coords.longitude)
      },
      async (err) => {
        console.error('WeatherProvider geolocation error:', err.code, err.message)
        // Try IP-based fallback on timeout or unavailable
        if (err.code === 2 || err.code === 3) {
          console.log('Trying IP-based location fallback...')
          const success = await fetchLocationFromIP()
          if (success) return
        }
        // Default to clear weather if all fails
        setWeather(prev => ({
          ...prev,
          loading: false,
          mood: 'clear',
          error: err.code === 1 ? 'Location permission denied' : 'Could not determine location',
        }))
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  const refreshWeather = () => {
    setWeather(prev => ({ ...prev, loading: true }))
    requestLocation()
  }

  useEffect(() => {
    // Check if we're in demo mode
    if (isDemoMode()) {
      setWeather({
        mood: 'clear',
        temperature: 22,
        weatherCode: 0,
        isDay: true,
        loading: false,
        error: null,
        isDemo: true,
      })
      return
    }

    // Try cached location first
    const cached = localStorage.getItem('weatherCache')
    if (cached) {
      const { lat, lon, timestamp } = JSON.parse(cached)
      // Use cache if less than 15 minutes old
      if (Date.now() - timestamp < 15 * 60 * 1000) {
        fetchWeather(lat, lon)
        return
      }
    }
    requestLocation()
  }, [])

  // Apply weather mood class to document
  useEffect(() => {
    if (!weather.loading) {
      const root = document.documentElement
      // Remove all weather classes
      root.classList.remove(
        'weather-clear',
        'weather-partly-cloudy',
        'weather-cloudy',
        'weather-rainy',
        'weather-stormy',
        'weather-snowy',
        'weather-foggy'
      )
      // Add current weather class
      root.classList.add(`weather-${weather.mood}`)
    }
  }, [weather.mood, weather.loading])

  return (
    <WeatherContext.Provider value={{ weather, refreshWeather, setDemoMood }}>
      {children}
    </WeatherContext.Provider>
  )
}

export function useWeather() {
  return useContext(WeatherContext)
}
