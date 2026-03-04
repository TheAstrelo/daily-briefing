'use client'

import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Mood } from '@/types'
import { formatDate, moodEmojis, cn } from '@/lib/utils'
import { getJournalEntry, addJournalEntry, updateJournalEntry } from '@/lib/db'

const moods: { mood: Mood; label: string }[] = [
  { mood: 'great', label: 'Great' },
  { mood: 'good', label: 'Good' },
  { mood: 'okay', label: 'Okay' },
  { mood: 'bad', label: 'Bad' },
  { mood: 'terrible', label: 'Terrible' },
]

export function MoodLogger() {
  const today = formatDate(new Date())
  const [selectedMood, setSelectedMood] = useState<Mood | undefined>()

  const existingEntry = useLiveQuery(() => getJournalEntry(today), [today])

  useEffect(() => {
    if (existingEntry?.mood) {
      setSelectedMood(existingEntry.mood)
    }
  }, [existingEntry])

  const handleMoodSelect = async (mood: Mood) => {
    setSelectedMood(mood)

    try {
      if (existingEntry?.id) {
        await updateJournalEntry(existingEntry.id, { mood })
      } else {
        await addJournalEntry({ date: today, content: '', mood })
      }
    } catch (error) {
      console.error('Failed to save mood:', error)
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎭</span>
          <CardTitle className="text-lg">How are you feeling?</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between gap-2">
          {moods.map(({ mood, label }) => (
            <button
              key={mood}
              onClick={() => handleMoodSelect(mood)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-lg transition-all',
                'hover:bg-[var(--card-inner-hover,#F5F2EC)]',
                selectedMood === mood && 'bg-[var(--card-inner-bg,#EDE9E1)] ring-2 ring-[var(--card-inner-border,#C9C3B8)]'
              )}
            >
              <span className="text-2xl">{moodEmojis[mood]}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
