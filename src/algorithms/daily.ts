import type { PuzzleDefinition } from '@/types/game'
import { generateRandomPuzzle } from './puzzleGenerator'
import { hashSeed } from './random'

export const DAILY_SIZE = 10
export const DAILY_PREFIX = 'daily-'

/** Local calendar date as `YYYY-MM-DD`; the daily puzzle changes at local midnight. */
export function dateKey(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** The date key `days` days before (negative) or after `key`. */
export function shiftDateKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number]
  return dateKey(new Date(y, m - 1, d + days))
}

/** Everyone gets the same puzzle on the same date. */
export function dailyPuzzle(key: string): PuzzleDefinition {
  const puzzle = generateRandomPuzzle({
    size: DAILY_SIZE,
    seed: hashSeed(`pixel-logic-daily:${key}`),
  })
  return { ...puzzle, id: `${DAILY_PREFIX}${key}`, title: '每日挑戰' }
}

export interface Streaks {
  /** Consecutive completed days ending today, or yesterday when today is not done yet. */
  current: number
  best: number
}

/** Streaks from the set of completed date keys. */
export function computeStreaks(completed: Iterable<string>, today: string): Streaks {
  const days = new Set(completed)
  let current = 0
  let day = days.has(today) ? today : shiftDateKey(today, -1)
  while (days.has(day)) {
    current += 1
    day = shiftDateKey(day, -1)
  }

  let best = 0
  for (const start of days) {
    // Count only from the first day of each run.
    if (days.has(shiftDateKey(start, -1))) continue
    let length = 0
    let d = start
    while (days.has(d)) {
      length += 1
      d = shiftDateKey(d, 1)
    }
    best = Math.max(best, length)
  }
  return { current, best }
}
