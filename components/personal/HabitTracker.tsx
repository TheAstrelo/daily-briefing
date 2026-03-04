'use client'

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn, formatDate } from '@/lib/utils'
import { getAllHabits, addHabit, deleteHabit, logHabit, getHabitLogsForDate } from '@/lib/db'
import type { Habit, HabitLog } from '@/types'

export function HabitTracker() {
  const today = formatDate(new Date())
  const [newHabitName, setNewHabitName] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const habits = useLiveQuery(() => getAllHabits(), []) ?? []
  const todayLogs = useLiveQuery(() => getHabitLogsForDate(today), [today]) ?? []

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return

    await addHabit({ name: newHabitName.trim() })
    setNewHabitName('')
    setIsAdding(false)
  }

  const handleDeleteHabit = async (id: number) => {
    await deleteHabit(id)
  }

  const handleToggleHabit = async (habitId: number, currentlyCompleted: boolean) => {
    await logHabit(habitId, today, !currentlyCompleted)
  }

  const isHabitCompleted = (habitId: number) => {
    const log = todayLogs.find((l: HabitLog) => l.habitId === habitId)
    return log?.completed ?? false
  }

  const completedCount = habits.filter((h: Habit) => h.id && isHabitCompleted(h.id)).length

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">✅</span>
            <CardTitle className="text-lg">Daily Habits</CardTitle>
          </div>
          {habits.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {completedCount}/{habits.length} done
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {habits.length === 0 && !isAdding ? (
          <p className="text-sm text-muted-foreground mb-3">
            No habits tracked yet. Add some habits to track daily.
          </p>
        ) : (
          <div className="space-y-2 mb-3">
            {habits.map((habit: Habit) => (
              <HabitItem
                key={habit.id}
                habit={habit}
                completed={habit.id ? isHabitCompleted(habit.id) : false}
                onToggle={() => habit.id && handleToggleHabit(habit.id, isHabitCompleted(habit.id))}
                onDelete={() => habit.id && handleDeleteHabit(habit.id)}
              />
            ))}
          </div>
        )}

        {isAdding ? (
          <div className="flex gap-2">
            <Input
              placeholder="Habit name"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
              autoFocus
            />
            <Button size="sm" onClick={handleAddHabit}>
              Add
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setIsAdding(true)}
          >
            + Add Habit
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function HabitItem({
  habit,
  completed,
  onToggle,
  onDelete,
}: {
  habit: Habit
  completed: boolean
  onToggle: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center justify-between p-2 border rounded-lg group">
      <button
        onClick={onToggle}
        className="flex items-center gap-3 flex-1"
      >
        <div
          className={cn(
            'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
            completed
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-muted-foreground'
          )}
        >
          {completed && <span className="text-xs">✓</span>}
        </div>
        <span
          className={cn(
            'text-sm',
            completed && 'line-through text-muted-foreground'
          )}
        >
          {habit.icon && <span className="mr-1">{habit.icon}</span>}
          {habit.name}
        </span>
      </button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
      >
        &times;
      </Button>
    </div>
  )
}
