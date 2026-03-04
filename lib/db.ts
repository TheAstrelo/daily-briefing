import Dexie, { type EntityTable } from 'dexie';
import type { Birthday, JournalEntry, Habit, HabitLog, CacheEntry } from '@/types';

const db = new Dexie('DailyBriefingDB') as Dexie & {
  birthdays: EntityTable<Birthday, 'id'>;
  journals: EntityTable<JournalEntry, 'id'>;
  habits: EntityTable<Habit, 'id'>;
  habitLogs: EntityTable<HabitLog, 'id'>;
  cache: EntityTable<CacheEntry, 'id'>;
};

db.version(1).stores({
  birthdays: '++id, name, date, category',
  journals: '++id, date, mood',
  habits: '++id, name',
  habitLogs: '++id, habitId, date, [habitId+date]',
  cache: '++id, key, expiresAt',
});

// Birthday helpers
export async function addBirthday(birthday: Omit<Birthday, 'id'>) {
  return db.birthdays.add(birthday);
}

export async function updateBirthday(id: number, updates: Partial<Birthday>) {
  return db.birthdays.update(id, updates);
}

export async function deleteBirthday(id: number) {
  return db.birthdays.delete(id);
}

export async function getAllBirthdays() {
  return db.birthdays.toArray();
}

export async function getTodaysBirthdays() {
  const today = new Date();
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return db.birthdays.where('date').equals(monthDay).toArray();
}

export async function getUpcomingBirthdays(days: number = 7) {
  const birthdays = await db.birthdays.toArray();
  const today = new Date();

  return birthdays.filter((birthday) => {
    const [month, day] = birthday.date.split('-').map(Number);
    const birthdayThisYear = new Date(today.getFullYear(), month - 1, day);

    // If birthday has passed this year, check next year
    if (birthdayThisYear < today) {
      birthdayThisYear.setFullYear(today.getFullYear() + 1);
    }

    const diffTime = birthdayThisYear.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 0 && diffDays <= days;
  }).sort((a, b) => {
    const [aMonth, aDay] = a.date.split('-').map(Number);
    const [bMonth, bDay] = b.date.split('-').map(Number);
    const today = new Date();

    const aDate = new Date(today.getFullYear(), aMonth - 1, aDay);
    const bDate = new Date(today.getFullYear(), bMonth - 1, bDay);

    if (aDate < today) aDate.setFullYear(today.getFullYear() + 1);
    if (bDate < today) bDate.setFullYear(today.getFullYear() + 1);

    return aDate.getTime() - bDate.getTime();
  });
}

// Journal helpers
export async function addJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt'>) {
  return db.journals.add({ ...entry, createdAt: new Date() });
}

export async function updateJournalEntry(id: number, updates: Partial<JournalEntry>) {
  return db.journals.update(id, updates);
}

export async function getJournalEntry(date: string) {
  return db.journals.where('date').equals(date).first();
}

export async function getRecentJournals(limit: number = 7) {
  return db.journals.orderBy('date').reverse().limit(limit).toArray();
}

// Habit helpers
export async function addHabit(habit: Omit<Habit, 'id' | 'createdAt'>) {
  return db.habits.add({ ...habit, createdAt: new Date() });
}

export async function deleteHabit(id: number) {
  await db.habitLogs.where('habitId').equals(id).delete();
  return db.habits.delete(id);
}

export async function getAllHabits() {
  return db.habits.toArray();
}

export async function logHabit(habitId: number, date: string, completed: boolean) {
  const existing = await db.habitLogs
    .where('[habitId+date]')
    .equals([habitId, date])
    .first();

  if (existing) {
    return db.habitLogs.update(existing.id!, { completed });
  }
  return db.habitLogs.add({ habitId, date, completed });
}

export async function getHabitLogsForDate(date: string) {
  return db.habitLogs.where('date').equals(date).toArray();
}

// Cache helpers
export async function getCached<T>(key: string): Promise<T | null> {
  const entry = await db.cache.where('key').equals(key).first();
  if (!entry) return null;

  if (new Date() > entry.expiresAt) {
    await db.cache.delete(entry.id!);
    return null;
  }

  return entry.data as T;
}

export async function setCache(key: string, data: unknown, ttlMinutes: number = 60) {
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  const existing = await db.cache.where('key').equals(key).first();
  if (existing) {
    return db.cache.update(existing.id!, { data, expiresAt });
  }
  return db.cache.add({ key, data, expiresAt });
}

export async function clearExpiredCache() {
  const now = new Date();
  return db.cache.where('expiresAt').below(now).delete();
}

export { db };
