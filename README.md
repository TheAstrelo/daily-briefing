# Daily Briefing

A beautiful, weather-reactive personal dashboard that provides your daily briefing with news, calendar events, stocks, and more. Built with Next.js 16 and featuring immersive weather animations.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?style=flat-square&logo=tailwind-css)

## Features

### Morning/Evening Briefing
- Comprehensive executive summary with your schedule, birthdays, and news headlines
- Time-aware greeting that switches between morning and evening modes
- AI-powered news summaries (requires OpenAI API key)

### Weather-Reactive UI
- Real-time weather data from Open-Meteo API (free, no key required)
- 7 weather conditions: Clear, Partly Cloudy, Cloudy, Rainy, Stormy, Snowy, Foggy
- Immersive ambient effects:
  - Rain and snow fall from cloud positions
  - Lightning originates from storm clouds
  - Fog drifts across the scene
- Dynamic backgrounds that adapt to weather and time of day

### Integrations
- **Google Calendar**: OAuth integration to display your events
- **News**: Tech and world news from NewsAPI
- **Stocks**: Real-time quotes from Alpha Vantage
- **Birthdays**: Track and display upcoming birthdays

### Demo Mode
When no API keys are configured, the app runs in demo mode with sample data, perfect for showcasing the UI.

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/daily-briefing.git
cd daily-briefing

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# Google OAuth (for Calendar integration)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# App URL (used for OAuth redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Enable demo mode
NEXT_PUBLIC_DEMO_MODE=false
```

API keys for News, Stocks, and AI summaries are configured in the Settings page and stored locally in the browser.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

The app includes a `vercel.json` configuration with demo mode enabled by default.

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable the Google Calendar API
4. Configure OAuth consent screen
5. Create OAuth 2.0 credentials
6. Add authorized redirect URIs:
   - Development: `http://localhost:3000/api/auth/google/callback`
   - Production: `https://your-app.vercel.app/api/auth/google/callback`

## Tech Stack

- **UI Library**: React 19
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: React Context + Hooks
- **Database**: Dexie (IndexedDB) for local browser storage
- **APIs**:
  - Open-Meteo (Weather)
  - NewsAPI (News)
  - Alpha Vantage (Stocks)
  - OpenAI (AI Summaries)
  - Google Calendar API

## Project Structure

```
daily-briefing/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (OAuth, calendar)
│   ├── settings/          # Settings page
│   └── page.tsx           # Main dashboard
├── components/
│   ├── briefing/          # Briefing section components
│   ├── dashboard/         # Dashboard components
│   ├── providers/         # Context providers (Weather, Time)
│   └── ui/                # shadcn/ui components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and API clients
└── types/                 # TypeScript type definitions
```

## License

MIT
