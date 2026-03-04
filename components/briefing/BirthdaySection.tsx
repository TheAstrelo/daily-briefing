'use client'

import { useState } from 'react'
import { BriefingCard } from './BriefingCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { Birthday } from '@/types'
import { addBirthday, deleteBirthday } from '@/lib/db'
import { getDaysUntilBirthday, calculateAge } from '@/lib/utils'

interface BirthdaySectionProps {
  todaysBirthdays: Birthday[]
  upcomingBirthdays: Birthday[]
  loading?: boolean
}

const categoryColors = {
  family: 'bg-pink-100 text-pink-800',
  friend: 'bg-blue-100 text-blue-800',
  work: 'bg-purple-100 text-purple-800',
  other: 'bg-gray-100 text-gray-800',
}

export function BirthdaySection({
  todaysBirthdays,
  upcomingBirthdays,
  loading,
}: BirthdaySectionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [newBirthday, setNewBirthday] = useState({
    name: '',
    month: '',
    day: '',
    year: '',
    notes: '',
    category: 'friend' as Birthday['category'],
  })

  const handleAdd = async () => {
    if (!newBirthday.name || !newBirthday.month || !newBirthday.day) return

    const month = newBirthday.month.padStart(2, '0')
    const day = newBirthday.day.padStart(2, '0')

    await addBirthday({
      name: newBirthday.name,
      date: `${month}-${day}`,
      year: newBirthday.year ? parseInt(newBirthday.year) : undefined,
      notes: newBirthday.notes || undefined,
      category: newBirthday.category,
    })

    setNewBirthday({
      name: '',
      month: '',
      day: '',
      year: '',
      notes: '',
      category: 'friend',
    })
    setIsOpen(false)
  }

  const handleDelete = async (id: number) => {
    await deleteBirthday(id)
  }

  return (
    <BriefingCard
      title="Birthdays"
      icon="🎂"
      description="Don't forget to celebrate!"
      loading={loading}
    >
      {todaysBirthdays.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            <span className="animate-pulse">🎉</span>
            Today
          </h4>
          <div className="space-y-2">
            {todaysBirthdays.map((birthday) => (
              <BirthdayItem
                key={birthday.id}
                birthday={birthday}
                isToday
                onDelete={() => birthday.id && handleDelete(birthday.id)}
              />
            ))}
          </div>
        </div>
      )}

      {upcomingBirthdays.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2">Upcoming (7 days)</h4>
          <div className="space-y-2">
            {upcomingBirthdays.map((birthday) => (
              <BirthdayItem
                key={birthday.id}
                birthday={birthday}
                onDelete={() => birthday.id && handleDelete(birthday.id)}
              />
            ))}
          </div>
        </div>
      )}

      {todaysBirthdays.length === 0 && upcomingBirthdays.length === 0 && (
        <p className="text-sm text-muted-foreground mb-4">
          No upcoming birthdays in the next 7 days.
        </p>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="w-full">
            + Add Birthday
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Birthday</DialogTitle>
            <DialogDescription>
              Add someone&apos;s birthday to remember.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newBirthday.name}
                onChange={(e) =>
                  setNewBirthday({ ...newBirthday, name: e.target.value })
                }
                placeholder="John Doe"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-2">
                <Label htmlFor="month">Month</Label>
                <Input
                  id="month"
                  type="number"
                  min="1"
                  max="12"
                  value={newBirthday.month}
                  onChange={(e) =>
                    setNewBirthday({ ...newBirthday, month: e.target.value })
                  }
                  placeholder="MM"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="day">Day</Label>
                <Input
                  id="day"
                  type="number"
                  min="1"
                  max="31"
                  value={newBirthday.day}
                  onChange={(e) =>
                    setNewBirthday({ ...newBirthday, day: e.target.value })
                  }
                  placeholder="DD"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Year (opt)</Label>
                <Input
                  id="year"
                  type="number"
                  min="1900"
                  max="2100"
                  value={newBirthday.year}
                  onChange={(e) =>
                    setNewBirthday({ ...newBirthday, year: e.target.value })
                  }
                  placeholder="YYYY"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <div className="flex gap-2 flex-wrap">
                {(['family', 'friend', 'work', 'other'] as const).map((cat) => (
                  <Badge
                    key={cat}
                    variant={newBirthday.category === cat ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() =>
                      setNewBirthday({ ...newBirthday, category: cat })
                    }
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={newBirthday.notes}
                onChange={(e) =>
                  setNewBirthday({ ...newBirthday, notes: e.target.value })
                }
                placeholder="Gift ideas, etc."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>Add Birthday</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </BriefingCard>
  )
}

function BirthdayItem({
  birthday,
  isToday = false,
  onDelete,
}: {
  birthday: Birthday
  isToday?: boolean
  onDelete: () => void
}) {
  const daysUntil = getDaysUntilBirthday(birthday.date)
  const age = birthday.year ? calculateAge(birthday.year) + (isToday ? 0 : 1) : null

  return (
    <div className="flex items-center justify-between p-2 border border-[var(--card-inner-border,#EDE9E1)] rounded-lg bg-[var(--card-inner-bg,#FDFCFA)] hover:bg-[var(--card-inner-hover,#F9F7F3)] transition-colors">
      <div className="flex items-center gap-2">
        <div>
          <span className="font-medium">{birthday.name}</span>
          {age && (
            <span className="text-muted-foreground ml-1">
              (turning {age})
            </span>
          )}
          <div className="flex items-center gap-2 mt-1">
            <Badge className={categoryColors[birthday.category]} variant="secondary">
              {birthday.category}
            </Badge>
            {!isToday && (
              <span className="text-xs text-muted-foreground">
                in {daysUntil} day{daysUntil !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        className="text-muted-foreground hover:text-destructive"
      >
        &times;
      </Button>
    </div>
  )
}
