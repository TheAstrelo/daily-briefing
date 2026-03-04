'use client'

import { useState, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { getJournalEntry, addJournalEntry, updateJournalEntry } from '@/lib/db'

export function JournalEntry() {
  const today = formatDate(new Date())
  const [content, setContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  const existingEntry = useLiveQuery(() => getJournalEntry(today), [today])

  useEffect(() => {
    if (existingEntry) {
      setContent(existingEntry.content)
    }
  }, [existingEntry])

  const handleSave = async () => {
    if (!content.trim()) return

    setIsSaving(true)
    try {
      if (existingEntry?.id) {
        await updateJournalEntry(existingEntry.id, { content })
      } else {
        await addJournalEntry({ date: today, content })
      }
      setLastSaved(new Date())
    } catch (error) {
      console.error('Failed to save journal entry:', error)
    } finally {
      setIsSaving(false)
    }
  }

  // Auto-save after 2 seconds of no typing
  useEffect(() => {
    if (!content || content === existingEntry?.content) return

    const timer = setTimeout(() => {
      handleSave()
    }, 2000)

    return () => clearTimeout(timer)
  }, [content, existingEntry?.content])

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">📝</span>
            <CardTitle className="text-lg">Quick Journal</CardTitle>
          </div>
          {lastSaved && (
            <span className="text-xs text-muted-foreground">
              Saved at {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        <CardDescription>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <textarea
          className="w-full min-h-[120px] p-3 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary bg-background"
          placeholder="How was your day? What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="flex justify-end mt-2">
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving || !content.trim()}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
