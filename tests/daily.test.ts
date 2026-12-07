import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import { computeStreaks, dailyPuzzle, dateKey, shiftDateKey } from '@/algorithms/daily'
import { solvePuzzle } from '@/algorithms/puzzleSolver'
import { useProgress } from '@/composables/useProgress'

describe('date keys', () => {
  it('uses the local calendar date', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(dateKey(new Date(2026, 0, 6, 0, 0))).toBe('2026-01-06')
  })

  it('shifts across months and years', () => {
    expect(shiftDateKey('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDateKey('2028-03-01', -1)).toBe('2028-02-29')
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('dailyPuzzle', () => {
  it('is the same 10x10 unique puzzle for a date, and differs between dates', () => {
    const a = dailyPuzzle('2026-12-07')
    expect(a).toEqual(dailyPuzzle('2026-12-07'))
    expect(a.id).toBe('daily-2026-12-07')
    expect(a.width).toBe(10)
    expect(solvePuzzle(generateClues(a.solution)).status).toBe('unique')
    expect(dailyPuzzle('2026-12-08').solution).not.toEqual(a.solution)
  })
})

describe('computeStreaks', () => {
  const today = '2026-12-07'

  it('counts back from today, or from yesterday when today is not done', () => {
    expect(computeStreaks(['2026-12-05', '2026-12-06', '2026-12-07'], today).current).toBe(3)
    expect(computeStreaks(['2026-12-05', '2026-12-06'], today).current).toBe(2)
    expect(computeStreaks(['2026-12-04', '2026-12-05'], today).current).toBe(0)
    expect(computeStreaks([], today)).toEqual({ current: 0, best: 0 })
  })

  it('finds the longest run anywhere', () => {
    const days = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-07']
    expect(computeStreaks(days, today)).toEqual({ current: 1, best: 4 })
  })

  it('counts runs across a month end', () => {
    expect(computeStreaks(['2026-11-30', '2026-12-01'], '2026-12-01').current).toBe(2)
  })
})

describe('recordDailyCompletion', () => {
  it('keeps the first completion time and the best time without hints', () => {
    const { recordDailyCompletion, daily, saveProgress, progress } = useProgress()
    const board = Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) =>
        r + c === 0 ? ('filled' as const) : ('unknown' as const),
      ),
    )
    saveProgress('daily-2026-12-07', board, 5, 0, { replacePrefix: 'daily-' })
    expect(recordDailyCompletion('2026-12-07', 90, 1)).toEqual({
      isNewBest: false,
      usedHints: true,
    })
    expect(daily.value['2026-12-07']!.bestSeconds).toBeUndefined()
    expect(progress.value['daily-2026-12-07']).toBeUndefined()
    expect(recordDailyCompletion('2026-12-07', 80).isNewBest).toBe(true)
    expect(recordDailyCompletion('2026-12-07', 85).isNewBest).toBe(false)
    expect(daily.value['2026-12-07']!.bestSeconds).toBe(80)
  })
})
