'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useTimeTheme } from '@/components/providers'
import type { BriefingMode } from '@/types'
import { getGreeting, cn } from '@/lib/utils'

interface DashboardHeroProps {
  mode: BriefingMode
  onModeChange: (mode: BriefingMode) => void
  onRefresh: () => void
  lastUpdated: Date | null
  isLoading: boolean
}

export function DashboardHero({
  mode,
  onModeChange,
  onRefresh,
  lastUpdated,
  isLoading,
}: DashboardHeroProps) {
  const { isEvening } = useTimeTheme()
  const greeting = getGreeting()
  const today = new Date()
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const handleModeToggle = (checked: boolean) => {
    onModeChange(checked ? 'evening' : 'morning')
  }

  return (
    <Card className="relative overflow-hidden border-white/15 bg-white/[0.06]">
      <CardContent className="relative pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* Time-based icon */}
            <div className="text-4xl">
              {isEvening ? <MoonIcon /> : <SunIcon />}
            </div>
            <div>
              <p className="text-lg text-foreground/80">{formattedDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label
                htmlFor="mode-toggle"
                className={cn(
                  'text-sm cursor-pointer transition-colors',
                  mode === 'morning' ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                Morning
              </Label>
              <Switch
                id="mode-toggle"
                checked={mode === 'evening'}
                onCheckedChange={handleModeToggle}
              />
              <Label
                htmlFor="mode-toggle"
                className={cn(
                  'text-sm cursor-pointer transition-colors',
                  mode === 'evening' ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                Evening
              </Label>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
              className="gap-2"
            >
              <RefreshIcon className={cn('size-4', isLoading && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </div>

        {lastUpdated && (
          <p className="text-xs text-muted-foreground mt-4">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function SunIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-10"
      style={{ color: 'var(--time-icon-primary)' }}
    >
      <circle cx="12" cy="12" r="4" fill="var(--time-icon-primary)" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="var(--time-icon-primary)"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-10"
      style={{ color: 'var(--time-icon-primary)' }}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      {/* Stars */}
      <circle cx="19" cy="5" r="1" fill="var(--time-icon-secondary)" stroke="none" />
      <circle cx="21" cy="9" r="0.5" fill="var(--time-icon-secondary)" stroke="none" />
    </svg>
  )
}

function RefreshIcon({ className }: { className?: string }) {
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
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  )
}
