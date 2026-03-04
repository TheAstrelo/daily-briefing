'use client'

import { useEffect, useState } from 'react'
import { useWeather, WeatherMood } from './WeatherProvider'
import { useTimeTheme } from './TimeThemeProvider'

export function AmbientEffects() {
  const { weather } = useWeather()
  const { isEvening } = useTimeTheme()

  if (weather.loading) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {weather.mood === 'rainy' && <RainEffect intensity="moderate" />}
      {weather.mood === 'stormy' && (
        <>
          <RainEffect intensity="heavy" />
          <LightningEffect />
        </>
      )}
      {weather.mood === 'snowy' && <SnowEffect />}
      {weather.mood === 'foggy' && <FogEffect isEvening={isEvening} />}
      {weather.mood === 'cloudy' && <CloudOverlay isEvening={isEvening} />}
    </div>
  )
}

// Cloud zones where rain/snow should fall from (matching CloudLayer positions)
const CLOUD_ZONES = [
  { left: 5, width: 20 },   // Cloud 1: 5% - 25%
  { left: 30, width: 18 },  // Cloud 2: 30% - 48%
  { left: 55, width: 15 },  // Cloud 3: 55% - 70%
  { left: 75, width: 15 },  // Cloud 4: 75% - 90%
]

// Get a random position within cloud zones
function getCloudZonePosition(): number {
  const zone = CLOUD_ZONES[Math.floor(Math.random() * CLOUD_ZONES.length)]
  return zone.left + Math.random() * zone.width
}

// Rain effect with CSS animation - rain falls from cloud layer
function RainEffect({ intensity }: { intensity: 'light' | 'moderate' | 'heavy' }) {
  const dropCount = intensity === 'heavy' ? 150 : intensity === 'moderate' ? 80 : 40
  // Clouds are positioned around 8-25% from top
  const cloudBase = 12

  return (
    <div className="absolute inset-0">
      {[...Array(dropCount)].map((_, i) => (
        <div
          key={i}
          className="rain-drop"
          style={{
            left: `${getCloudZonePosition()}%`,
            top: `${cloudBase + Math.random() * 8}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${0.6 + Math.random() * 0.4}s`,
            opacity: 0.3 + Math.random() * 0.4,
          }}
        />
      ))}
      {/* Rain mist at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background: 'linear-gradient(to top, rgba(150,170,190,0.2) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}

// Snow effect - falls from cloud zones
function SnowEffect() {
  const cloudBase = 12

  return (
    <div className="absolute inset-0">
      {[...Array(60)].map((_, i) => {
        const size = 3 + Math.random() * 5
        return (
          <div
            key={i}
            className="snow-flake"
            style={{
              left: `${getCloudZonePosition()}%`,
              top: `${cloudBase + Math.random() * 8}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`,
              opacity: 0.6 + Math.random() * 0.4,
            }}
          />
        )
      })}
      {/* Snow accumulation glow at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-24"
        style={{
          background: 'linear-gradient(to top, rgba(255,255,255,0.15) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}

// Lightning effect - originates from cloud layer
function LightningEffect() {
  const [flash, setFlash] = useState(false)
  const [boltPosition, setBoltPosition] = useState({ left: 50, show: false })
  const cloudBase = 15 // percentage from top where clouds are

  useEffect(() => {
    const triggerLightning = () => {
      // Randomize bolt position
      setBoltPosition({
        left: 15 + Math.random() * 70,
        show: Math.random() > 0.4, // 60% chance to show bolt
      })

      setFlash(true)
      setTimeout(() => setFlash(false), 150)

      // Random double flash
      if (Math.random() > 0.5) {
        setTimeout(() => {
          setFlash(true)
          setTimeout(() => setFlash(false), 100)
        }, 200)
      }

      // Schedule next lightning
      const nextFlash = 3000 + Math.random() * 8000
      setTimeout(triggerLightning, nextFlash)
    }

    const timeout = setTimeout(triggerLightning, 2000 + Math.random() * 3000)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <>
      {/* Cloud illumination during flash */}
      {flash && (
        <div
          className="absolute left-0 right-0"
          style={{
            top: `${cloudBase - 5}%`,
            height: '15%',
            background: 'radial-gradient(ellipse at center, rgba(255,255,240,0.6) 0%, transparent 70%)',
          }}
        />
      )}
      {/* Lightning flash overlay */}
      <div
        className="absolute inset-0 transition-opacity duration-75"
        style={{
          backgroundColor: 'rgba(255,255,255,0.2)',
          opacity: flash ? 1 : 0,
        }}
      />
      {/* Lightning bolt SVG - originates from cloud layer */}
      {flash && boltPosition.show && (
        <svg
          className="absolute"
          style={{
            top: `${cloudBase}%`,
            left: `${boltPosition.left}%`,
            width: '80px',
            height: '350px',
            transform: 'translateX(-50%)',
          }}
          viewBox="0 0 80 350"
        >
          {/* Main bolt */}
          <path
            d="M40,0 L35,80 L55,90 L30,180 L50,190 L20,280 L40,285 L5,350 L30,275 L10,270 L40,175 L20,165 L45,85 L25,75 Z"
            fill="rgba(255,255,220,0.95)"
            filter="url(#lightning-glow)"
          />
          {/* Branch bolt */}
          <path
            d="M45,120 L60,150 L55,155 L70,200"
            fill="none"
            stroke="rgba(255,255,220,0.8)"
            strokeWidth="3"
            filter="url(#lightning-glow)"
          />
          <defs>
            <filter id="lightning-glow" x="-100%" y="-50%" width="300%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      )}
    </>
  )
}

// Fog effect
function FogEffect({ isEvening }: { isEvening: boolean }) {
  const fogColor = isEvening ? 'rgba(30,30,50,0.6)' : 'rgba(200,210,220,0.5)'

  return (
    <>
      {/* Layered fog */}
      <div
        className="absolute inset-0 animate-fog-drift"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${fogColor} 30%, ${fogColor} 70%, transparent 100%)`,
        }}
      />
      <div
        className="absolute inset-0 animate-fog-drift-slow"
        style={{
          background: `linear-gradient(90deg, ${fogColor} 0%, transparent 40%, transparent 60%, ${fogColor} 100%)`,
        }}
      />
      {/* Reduced visibility overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: isEvening
            ? 'radial-gradient(ellipse at center, transparent 0%, rgba(20,20,40,0.4) 100%)'
            : 'radial-gradient(ellipse at center, transparent 0%, rgba(180,190,200,0.3) 100%)',
        }}
      />
    </>
  )
}

// Cloud overlay for overcast conditions
function CloudOverlay({ isEvening }: { isEvening: boolean }) {
  const overlayColor = isEvening ? 'rgba(30,30,50,0.3)' : 'rgba(150,160,170,0.25)'

  return (
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(180deg, ${overlayColor} 0%, transparent 50%)`,
      }}
    />
  )
}
