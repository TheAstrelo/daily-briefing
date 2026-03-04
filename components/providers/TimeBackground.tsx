'use client'

import { useTimeTheme } from './TimeThemeProvider'
import { useWeather, WeatherMood } from './WeatherProvider'

export function TimeBackground() {
  const { isEvening } = useTimeTheme()
  const { weather } = useWeather()

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {isEvening ? (
        <EveningScene weatherMood={weather.mood} />
      ) : (
        <MorningScene weatherMood={weather.mood} />
      )}
    </div>
  )
}

// Sky gradients for different weather conditions - maintaining natural tones
const skyGradients = {
  morning: {
    clear: `linear-gradient(180deg, #89CFF0 0%, #A7D8DE 25%, #E8D5B7 55%, #F5E6D3 75%, #FFF8F0 100%)`,
    'partly-cloudy': `linear-gradient(180deg, #7BB8D8 0%, #9AC5D0 25%, #D4C8B5 55%, #E8DCD0 75%, #F5F0EA 100%)`,
    // Cloudy: soft blue-grey sky, dimmed but not grey
    cloudy: `linear-gradient(180deg, #8AAFC5 0%, #9DBDCC 25%, #B5CCD5 55%, #C8D8E0 75%, #DCE5EA 100%)`,
    // Rainy: darker blue-grey with subtle warmth at horizon
    rainy: `linear-gradient(180deg, #6A8595 0%, #7A95A5 25%, #8AA5B2 55%, #9AB2BC 75%, #B0C0C8 100%)`,
    // Stormy: dramatic dark blue-grey
    stormy: `linear-gradient(180deg, #3A4855 0%, #4A5865 25%, #5A6875 55%, #687580 75%, #788590 100%)`,
    // Snowy: pale blue-white
    snowy: `linear-gradient(180deg, #B8D0E0 0%, #C8DCE8 25%, #D8E8F0 55%, #E8F0F5 75%, #F5F8FA 100%)`,
    // Foggy: soft hazy blue-grey
    foggy: `linear-gradient(180deg, #A0B8C8 0%, #B0C5D2 25%, #C0D0DA 55%, #D0DCE2 75%, #E0E8EC 100%)`,
  },
  evening: {
    clear: `linear-gradient(180deg, #0A0A1A 0%, #1A1A3A 20%, #2A2A4A 40%, #3A3A5A 60%, #2A2A4A 80%, #1A1A3A 100%)`,
    'partly-cloudy': `linear-gradient(180deg, #101018 0%, #1A1A2A 20%, #252535 40%, #303040 60%, #252535 80%, #1A1A2A 100%)`,
    cloudy: `linear-gradient(180deg, #151520 0%, #202030 20%, #2A2A3A 40%, #353545 60%, #2A2A3A 80%, #202030 100%)`,
    rainy: `linear-gradient(180deg, #101018 0%, #181825 20%, #202030 40%, #282838 60%, #202030 80%, #181825 100%)`,
    stormy: `linear-gradient(180deg, #080810 0%, #101018 20%, #181820 40%, #1A1A25 60%, #181820 80%, #101018 100%)`,
    snowy: `linear-gradient(180deg, #1A1A25 0%, #252535 20%, #353545 40%, #454555 60%, #353545 80%, #252535 100%)`,
    foggy: `linear-gradient(180deg, #151520 0%, #1E1E2A 20%, #282835 40%, #323240 60%, #282835 80%, #1E1E2A 100%)`,
  },
}

// Hill colors for different weather - maintaining natural hues, just dimmed
const hillColors = {
  morning: {
    clear: { far: ['#B8D4B8', '#9DC49D'], mid: ['#8BBF8B', '#6BA86B'], near: ['#5A9A5A', '#3D7A3D'], front: ['#4A8B4A', '#3A7A3A', '#2D652D'] },
    'partly-cloudy': { far: ['#A8C4A8', '#8DB48D'], mid: ['#7BAF7B', '#5B985B'], near: ['#4A8A4A', '#2D6A2D'], front: ['#3A7B3A', '#2A6A2A', '#1D551D'] },
    // Cloudy: muted greens, less vibrant but still green
    cloudy: { far: ['#9DB89D', '#88A888'], mid: ['#78A078', '#609060'], near: ['#508050', '#407040'], front: ['#406840', '#356035', '#2A502A'] },
    // Rainy: darker muted greens with slight blue-green tint
    rainy: { far: ['#8AAA8A', '#759575'], mid: ['#658565', '#557555'], near: ['#456545', '#355535'], front: ['#354D35', '#2A452A', '#203820'] },
    // Stormy: very dark but still has green undertone
    stormy: { far: ['#506050', '#405040'], mid: ['#384838', '#2D3D2D'], near: ['#253525', '#1D2D1D'], front: ['#1A281A', '#152015', '#101810'] },
    // Snowy: frost-touched greens, pale but still natural
    snowy: { far: ['#C8D8C8', '#B8C8B8'], mid: ['#A8B8A8', '#98A898'], near: ['#889888', '#788878'], front: ['#708070', '#607060', '#506050'] },
    // Foggy: greens with grey haze overlay
    foggy: { far: ['#A0B8A0', '#90A890'], mid: ['#809880', '#708870'], near: ['#607860', '#506850'], front: ['#486048', '#405840', '#384838'] },
  },
  evening: {
    clear: { far: ['#252540', '#1A1A30'], mid: ['#1A1A35', '#121225'], near: ['#12122A', '#0A0A1A'], front: ['#0A0A1A', '#050510', '#000005'] },
    'partly-cloudy': { far: ['#202035', '#151528'], mid: ['#15152A', '#10101D'], near: ['#101020', '#080815'], front: ['#080815', '#040408', '#000002'] },
    cloudy: { far: ['#1A1A2A', '#121220'], mid: ['#121220', '#0A0A15'], near: ['#0A0A18', '#050510'], front: ['#050510', '#020208', '#000002'] },
    rainy: { far: ['#151522', '#0D0D18'], mid: ['#0D0D18', '#080810'], near: ['#080812', '#040408'], front: ['#040408', '#020204', '#000001'] },
    stormy: { far: ['#101018', '#080810'], mid: ['#080810', '#040408'], near: ['#04040A', '#020205'], front: ['#020205', '#010102', '#000000'] },
    snowy: { far: ['#303040', '#252535'], mid: ['#252535', '#1A1A28'], near: ['#1A1A25', '#101018'], front: ['#101018', '#080810', '#040408'] },
    foggy: { far: ['#1A1A28', '#121220'], mid: ['#121220', '#0A0A15'], near: ['#0A0A15', '#050510'], front: ['#050510', '#020208', '#000002'] },
  },
}

function MorningScene({ weatherMood }: { weatherMood: WeatherMood }) {
  const showSun = weatherMood === 'clear' || weatherMood === 'partly-cloudy'
  const showClouds = weatherMood !== 'clear'
  const cloudOpacity = weatherMood === 'cloudy' ? 0.95 : weatherMood === 'rainy' || weatherMood === 'stormy' ? 0.98 : 0.85
  const hills = hillColors.morning[weatherMood]

  return (
    <div className="relative w-full h-full">
      {/* Sky gradient based on weather */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: skyGradients.morning[weatherMood] }}
      />

      {/* Sun - only visible in clear/partly-cloudy */}
      {showSun && (
        <div
          className="absolute -top-6 -right-6 sm:-top-4 sm:-right-4 transition-opacity duration-1000"
          style={{ opacity: weatherMood === 'partly-cloudy' ? 0.7 : 1 }}
        >
          <div className="relative">
            <div
              className="absolute rounded-full"
              style={{
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(255,220,150,0.25) 0%, rgba(255,200,100,0.1) 40%, transparent 70%)',
                transform: 'translate(-160px, -160px)',
              }}
            />
            <div
              className="absolute rounded-full animate-pulse"
              style={{
                width: '280px',
                height: '280px',
                background: 'radial-gradient(circle, rgba(255,200,100,0.4) 0%, rgba(255,180,50,0.15) 50%, transparent 70%)',
                transform: 'translate(-100px, -100px)',
                animationDuration: '4s',
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: '180px',
                height: '180px',
                background: 'radial-gradient(circle, rgba(255,230,150,0.6) 0%, rgba(255,200,80,0.3) 50%, transparent 75%)',
                transform: 'translate(-50px, -50px)',
              }}
            />
            <svg
              className="absolute animate-spin-slow"
              width="200"
              height="200"
              viewBox="0 0 200 200"
              style={{ transform: 'translate(-60px, -60px)' }}
            >
              {[...Array(16)].map((_, i) => (
                <line
                  key={i}
                  x1="100"
                  y1="100"
                  x2="100"
                  y2={i % 2 === 0 ? '15' : '30'}
                  stroke="rgba(255,220,120,0.4)"
                  strokeWidth={i % 2 === 0 ? '3' : '2'}
                  strokeLinecap="round"
                  transform={`rotate(${i * 22.5} 100 100)`}
                />
              ))}
            </svg>
            <div
              className="rounded-full"
              style={{
                width: '80px',
                height: '80px',
                background: `radial-gradient(circle at 30% 30%, #FFFEF8 0%, #FFF0B0 20%, #FFD700 50%, #E6A800 80%, #CC8400 100%)`,
                boxShadow: `0 0 30px rgba(255,255,200,0.8), 0 0 60px rgba(255,215,0,0.6), 0 0 100px rgba(255,180,0,0.4), 0 0 150px rgba(255,150,0,0.2), inset -8px -8px 20px rgba(204,132,0,0.4)`,
              }}
            />
          </div>
        </div>
      )}

      {/* Clouds - only show when not clear */}
      {weatherMood !== 'clear' && (
        <div className="absolute inset-0 overflow-hidden">
          <CloudLayer opacity={cloudOpacity} variant={weatherMood} />
        </div>
      )}

      {/* Cloud covering sun for partly-cloudy */}
      {weatherMood === 'partly-cloudy' && (
        <svg
          className="absolute -top-4 -right-8 sm:top-0 sm:-right-4"
          width="220"
          height="140"
          viewBox="0 0 220 140"
          style={{ opacity: 0.9 }}
        >
          <ellipse cx="70" cy="80" rx="65" ry="45" fill="rgba(220,230,240,0.95)" />
          <ellipse cx="140" cy="70" rx="75" ry="55" fill="rgba(230,238,245,0.98)" />
          <ellipse cx="190" cy="85" rx="50" ry="40" fill="rgba(215,225,235,0.9)" />
          <ellipse cx="110" cy="95" rx="55" ry="35" fill="rgba(225,233,242,0.85)" />
        </svg>
      )}

      {/* Landscape */}
      <svg
        className="absolute bottom-0 left-0 w-full transition-all duration-1000"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        style={{ height: '45vh', minHeight: '250px' }}
      >
        <defs>
          <linearGradient id="hillFarM" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.far[0]} />
            <stop offset="100%" stopColor={hills.far[1]} />
          </linearGradient>
          <linearGradient id="hillMidM" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.mid[0]} />
            <stop offset="100%" stopColor={hills.mid[1]} />
          </linearGradient>
          <linearGradient id="hillNearM" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.near[0]} />
            <stop offset="100%" stopColor={hills.near[1]} />
          </linearGradient>
          <linearGradient id="hillFrontM" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.front[0]} />
            <stop offset="50%" stopColor={hills.front[1]} />
            <stop offset="100%" stopColor={hills.front[2]} />
          </linearGradient>
        </defs>

        <path d="M0,200 L200,120 L350,180 L500,100 L650,160 L800,80 L950,150 L1100,90 L1250,140 L1440,60 L1440,400 L0,400 Z" fill="url(#hillFarM)" opacity="0.5" />
        <path d="M0,260 C120,220 240,280 360,230 C480,180 600,250 720,200 C840,150 960,220 1080,180 C1200,140 1320,200 1440,160 L1440,400 L0,400 Z" fill="url(#hillMidM)" opacity="0.7" />
        <path d="M0,300 C180,260 300,320 480,280 C660,240 780,300 960,270 C1140,240 1260,290 1440,260 L1440,400 L0,400 Z" fill="url(#hillNearM)" opacity="0.85" />
        <path d="M0,340 C200,320 400,360 600,330 C800,300 1000,350 1200,325 C1350,305 1400,340 1440,330 L1440,400 L0,400 Z" fill="url(#hillFrontM)" />
      </svg>

      {/* Atmospheric haze */}
      <div
        className="absolute bottom-0 left-0 w-full pointer-events-none transition-opacity duration-1000"
        style={{
          height: '30%',
          background: weatherMood === 'foggy'
            ? 'linear-gradient(to top, rgba(180,190,200,0.5) 0%, rgba(180,190,200,0.3) 50%, transparent 100%)'
            : weatherMood === 'rainy' || weatherMood === 'stormy'
            ? 'linear-gradient(to top, rgba(100,110,120,0.3) 0%, transparent 100%)'
            : 'linear-gradient(to top, rgba(255,248,240,0.3) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}

function EveningScene({ weatherMood }: { weatherMood: WeatherMood }) {
  const showMoon = weatherMood === 'clear' || weatherMood === 'partly-cloudy'
  const showStars = weatherMood === 'clear' || weatherMood === 'partly-cloudy' || weatherMood === 'snowy'
  const starCount = weatherMood === 'clear' ? 80 : weatherMood === 'snowy' ? 40 : 30
  const hills = hillColors.evening[weatherMood]

  return (
    <div className="relative w-full h-full">
      {/* Sky gradient */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: skyGradients.evening[weatherMood] }}
      />

      {/* Stars */}
      {showStars && (
        <div className="absolute inset-0">
          {[...Array(starCount)].map((_, i) => {
            const size = Math.random() > 0.9 ? 3 : Math.random() > 0.7 ? 2 : 1
            return (
              <div
                key={i}
                className="absolute rounded-full animate-twinkle"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  backgroundColor: i % 10 === 0 ? '#E8E0FF' : i % 7 === 0 ? '#FFE8D0' : '#FFFFFF',
                  top: `${Math.random() * 55}%`,
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 4}s`,
                  animationDuration: `${3 + Math.random() * 3}s`,
                  boxShadow: size > 1 ? `0 0 ${size * 2}px rgba(255,255,255,0.5)` : 'none',
                  opacity: weatherMood === 'partly-cloudy' ? 0.6 : 1,
                }}
              />
            )
          })}
        </div>
      )}

      {/* Moon */}
      {showMoon && (
        <div
          className="absolute top-16 right-20 sm:top-20 sm:right-28 transition-opacity duration-1000"
          style={{ opacity: weatherMood === 'partly-cloudy' ? 0.7 : 1 }}
        >
          <div className="relative">
            <div
              className="absolute rounded-full"
              style={{
                width: '150px',
                height: '150px',
                background: 'radial-gradient(circle, rgba(255,250,230,0.15) 0%, transparent 70%)',
                transform: 'translate(-45px, -45px)',
              }}
            />
            <div
              className="rounded-full"
              style={{
                width: '60px',
                height: '60px',
                background: `radial-gradient(circle at 35% 35%, #FFFEF5 0%, #F5F0E0 40%, #E8E0D0 70%, #D8D0C0 100%)`,
                boxShadow: `0 0 40px rgba(255,250,230,0.3), 0 0 80px rgba(255,250,230,0.15), inset -8px -8px 20px rgba(200,190,170,0.4)`,
              }}
            />
          </div>
        </div>
      )}

      {/* Aurora for clear nights */}
      {weatherMood === 'clear' && (
        <div
          className="absolute top-0 left-0 w-full h-1/3 opacity-20"
          style={{
            background: `linear-gradient(135deg, transparent 0%, rgba(100,150,200,0.3) 25%, rgba(150,100,180,0.2) 50%, rgba(100,180,150,0.3) 75%, transparent 100%)`,
          }}
        />
      )}

      {/* Night clouds for bad weather */}
      {(weatherMood === 'cloudy' || weatherMood === 'rainy' || weatherMood === 'stormy') && (
        <div className="absolute inset-0 overflow-hidden">
          <CloudLayer opacity={0.6} variant={weatherMood} dark />
        </div>
      )}

      {/* Landscape */}
      <svg
        className="absolute bottom-0 left-0 w-full transition-all duration-1000"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        style={{ height: '45vh', minHeight: '250px' }}
      >
        <defs>
          <linearGradient id="hillFarE" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.far[0]} />
            <stop offset="100%" stopColor={hills.far[1]} />
          </linearGradient>
          <linearGradient id="hillMidE" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.mid[0]} />
            <stop offset="100%" stopColor={hills.mid[1]} />
          </linearGradient>
          <linearGradient id="hillNearE" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hills.near[0]} />
            <stop offset="100%" stopColor={hills.near[1]} />
          </linearGradient>
        </defs>

        <path d="M0,200 L200,120 L350,180 L500,100 L650,160 L800,80 L950,150 L1100,90 L1250,140 L1440,60 L1440,400 L0,400 Z" fill="url(#hillFarE)" />
        <path d="M0,260 C120,220 240,280 360,230 C480,180 600,250 720,200 C840,150 960,220 1080,180 C1200,140 1320,200 1440,160 L1440,400 L0,400 Z" fill="url(#hillMidE)" />
        <path d="M0,320 C180,290 300,340 480,300 C660,260 780,320 960,290 C1140,260 1260,310 1440,280 L1440,400 L0,400 Z" fill="url(#hillNearE)" />
      </svg>

      {/* Ambient glow */}
      <div
        className="absolute bottom-0 left-0 w-full"
        style={{
          height: '20%',
          background: 'linear-gradient(to top, rgba(30,30,60,0.5) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}

// Cloud layer component
function CloudLayer({ opacity, variant, dark = false }: { opacity: number; variant: WeatherMood; dark?: boolean }) {
  const cloudColor = dark
    ? variant === 'stormy' ? 'rgba(30,30,40,' : 'rgba(50,55,65,'
    : variant === 'stormy' ? 'rgba(60,65,75,' : variant === 'rainy' ? 'rgba(120,130,140,' : 'rgba(220,230,240,'

  return (
    <>
      <svg
        className="absolute top-8 left-[5%] animate-cloud-drift"
        width="280"
        height="120"
        viewBox="0 0 280 120"
        style={{ animationDuration: '60s', opacity }}
      >
        <ellipse cx="80" cy="70" rx="70" ry="40" fill={`${cloudColor}0.8)`} />
        <ellipse cx="150" cy="60" rx="80" ry="50" fill={`${cloudColor}0.9)`} />
        <ellipse cx="220" cy="75" rx="55" ry="35" fill={`${cloudColor}0.7)`} />
        <ellipse cx="120" cy="80" rx="60" ry="30" fill={`${cloudColor}0.6)`} />
      </svg>

      <svg
        className="absolute top-16 left-[30%] animate-cloud-drift-slow"
        width="240"
        height="100"
        viewBox="0 0 240 100"
        style={{ animationDuration: '75s', animationDelay: '5s', opacity: opacity * 0.9 }}
      >
        <ellipse cx="70" cy="55" rx="60" ry="35" fill={`${cloudColor}0.85)`} />
        <ellipse cx="140" cy="50" rx="70" ry="40" fill={`${cloudColor}0.9)`} />
        <ellipse cx="190" cy="60" rx="45" ry="30" fill={`${cloudColor}0.75)`} />
      </svg>

      <svg
        className="absolute top-4 left-[55%] animate-cloud-drift"
        width="200"
        height="90"
        viewBox="0 0 200 90"
        style={{ animationDuration: '55s', animationDelay: '10s', opacity: opacity * 0.85 }}
      >
        <ellipse cx="60" cy="50" rx="50" ry="30" fill={`${cloudColor}0.8)`} />
        <ellipse cx="120" cy="45" rx="60" ry="35" fill={`${cloudColor}0.85)`} />
        <ellipse cx="160" cy="55" rx="35" ry="25" fill={`${cloudColor}0.7)`} />
      </svg>

      <svg
        className="absolute top-24 left-[75%] animate-cloud-drift-slow"
        width="180"
        height="80"
        viewBox="0 0 180 80"
        style={{ animationDuration: '65s', animationDelay: '3s', opacity: opacity * 0.8 }}
      >
        <ellipse cx="50" cy="45" rx="45" ry="28" fill={`${cloudColor}0.75)`} />
        <ellipse cx="100" cy="40" rx="55" ry="32" fill={`${cloudColor}0.85)`} />
        <ellipse cx="145" cy="48" rx="30" ry="22" fill={`${cloudColor}0.7)`} />
      </svg>

      {/* Extra clouds for heavy weather */}
      {(variant === 'cloudy' || variant === 'rainy' || variant === 'stormy') && (
        <>
          <svg
            className="absolute top-32 left-[15%] animate-cloud-drift"
            width="220"
            height="100"
            viewBox="0 0 220 100"
            style={{ animationDuration: '70s', animationDelay: '8s', opacity: opacity * 0.75 }}
          >
            <ellipse cx="60" cy="55" rx="55" ry="35" fill={`${cloudColor}0.8)`} />
            <ellipse cx="130" cy="50" rx="65" ry="38" fill={`${cloudColor}0.85)`} />
            <ellipse cx="180" cy="58" rx="40" ry="28" fill={`${cloudColor}0.7)`} />
          </svg>
          <svg
            className="absolute top-20 left-[45%] animate-cloud-drift-slow"
            width="260"
            height="110"
            viewBox="0 0 260 110"
            style={{ animationDuration: '80s', animationDelay: '12s', opacity: opacity * 0.7 }}
          >
            <ellipse cx="80" cy="60" rx="70" ry="42" fill={`${cloudColor}0.75)`} />
            <ellipse cx="160" cy="55" rx="75" ry="45" fill={`${cloudColor}0.8)`} />
            <ellipse cx="220" cy="65" rx="45" ry="32" fill={`${cloudColor}0.65)`} />
          </svg>
        </>
      )}
    </>
  )
}
