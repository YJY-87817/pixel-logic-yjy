import { describe, expect, it } from 'vitest'
import { readStorage, reloadGameStorage, STORAGE_KEY } from '@/composables/useGameStorage'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { getPuzzleById } from '@/data/puzzles'
import type { Board } from '@/types/game'

const p01 = getPuzzleById('p01')!
const p03 = getPuzzleById('p03')!
const boardWith = (cell: 'filled' | 'marked'): Board =>
  Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => (r === 0 && c === 0 ? cell : 'unknown')),
  )

describe('useProgress', () => {
  it('saves and restores an unfinished game', () => {
    const { saveProgress, loadProgress, continuePuzzleId, statusOf } = useProgress()
    saveProgress('p01', boardWith('filled'), 12.7)
    expect(continuePuzzleId.value).toBe('p01')
    expect(statusOf(p01)).toBe('inProgress')

    reloadGameStorage()
    const restored = useProgress().loadProgress(p01)
    expect(restored?.elapsedSeconds).toBe(12)
    expect(restored?.board[0]![0]).toBe('filled')
    expect(loadProgress(p01)).not.toBeNull()
  })

  it('removes the save when the board is cleared', () => {
    const { saveProgress, progress, continuePuzzleId } = useProgress()
    saveProgress('p01', boardWith('marked'), 3)
    saveProgress(
      'p01',
      boardWith('filled').map((r) => r.map(() => 'unknown')),
      5,
    )
    expect(progress.value.p01).toBeUndefined()
    expect(continuePuzzleId.value).toBeNull()
  })

  it('drops a save that no longer fits the puzzle', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        progress: { p01: { cells: ['#'], elapsedSeconds: 1, updatedAt: 'x' } },
      }),
    )
    reloadGameStorage()
    const { loadProgress, progress } = useProgress()
    expect(loadProgress(p01)).toBeNull()
    expect(progress.value.p01).toBeUndefined()
    expect(readStorage(localStorage).data.progress.p01).toBeUndefined()
  })

  it('records completions, keeps the best time and clears the save', () => {
    const { saveProgress, recordCompletion, records, progress, statusOf } = useProgress()
    saveProgress('p01', boardWith('filled'), 30)
    expect(recordCompletion('p01', 40)).toEqual({ isNewBest: false, usedHints: false })
    const first = records.value.p01!
    expect(first.bestSeconds).toBe(40)
    expect(progress.value.p01).toBeUndefined()
    expect(statusOf(p01)).toBe('completed')

    expect(recordCompletion('p01', 50)).toEqual({ isNewBest: false, usedHints: false })
    expect(records.value.p01!.bestSeconds).toBe(40)
    expect(recordCompletion('p01', 25)).toEqual({ isNewBest: true, usedHints: false })
    expect(records.value.p01).toEqual({ bestSeconds: 25, completedAt: first.completedAt })
  })

  it('counts a completion with hints without setting the best time', () => {
    const { recordCompletion, records, statusOf } = useProgress()
    expect(recordCompletion('p01', 5, 2)).toEqual({ isNewBest: false, usedHints: true })
    expect(records.value.p01!.bestSeconds).toBeUndefined()
    expect(statusOf(p01)).toBe('completed')
    expect(statusOf(p03)).toBe('new')
    expect(recordCompletion('p01', 50)).toEqual({ isNewBest: true, usedHints: false })
    expect(records.value.p01!.bestSeconds).toBe(50)
    recordCompletion('p01', 1, 1)
    expect(records.value.p01!.bestSeconds).toBe(50)
  })

  it('keeps the hint count, even on an empty board', () => {
    const { saveProgress, loadProgress } = useProgress()
    saveProgress('p01', boardWith('filled'), 3, 2)
    expect(loadProgress(p01)?.hintsUsed).toBe(2)
    const empty = boardWith('filled').map((r) => r.map(() => 'unknown' as const))
    saveProgress('p01', empty, 4, 2)
    expect(loadProgress(p01)?.hintsUsed).toBe(2)
  })

  it('unlocks normal puzzles after an easy one is completed', () => {
    const { recordCompletion, statusOf } = useProgress()
    expect(statusOf(p03)).toBe('locked')
    recordCompletion('p01', 10)
    expect(statusOf(p03)).toBe('new')
  })

  it('clears all progress but keeps settings', () => {
    useSettings().updateSettings({ showTimer: false })
    const { saveProgress, recordCompletion, clearAllProgress, records, progress, completedCount } =
      useProgress()
    recordCompletion('p01', 10)
    saveProgress('p02', boardWith('filled'), 3)
    expect(completedCount.value).toBe(1)
    clearAllProgress()
    expect(records.value).toEqual({})
    expect(progress.value).toEqual({})
    const stored = readStorage(localStorage).data
    expect(stored.records).toEqual({})
    expect(stored.lastPlayedId).toBeNull()
    expect(stored.settings.showTimer).toBe(false)
  })
})

describe('random puzzles', () => {
  it('counts completions and keeps the best time without hints', () => {
    const { recordRandomCompletion, randomStats } = useProgress()
    expect(recordRandomCompletion(10, 60).stats).toEqual({ completed: 1, bestSeconds: 60 })
    expect(recordRandomCompletion(10, 40).isNewBest).toBe(true)
    expect(recordRandomCompletion(10, 10, 2)).toMatchObject({ isNewBest: false, usedHints: true })
    expect(randomStats.value[10]).toEqual({ completed: 3, bestSeconds: 40 })
    expect(recordRandomCompletion(5, 10, 1).stats).toEqual({ completed: 1 })
  })

  it('keeps one unfinished random game per size and never makes it the continue game', () => {
    const { saveProgress, findProgressId, progress, continuePuzzleId, recordRandomCompletion } =
      useProgress()
    saveProgress('random-5-1', boardWith('filled'), 1, 0, { replacePrefix: 'random-5-' })
    saveProgress('random-5-2', boardWith('filled'), 1, 0, { replacePrefix: 'random-5-' })
    expect(Object.keys(progress.value)).toEqual(['random-5-2'])
    expect(findProgressId('random-5-')).toBe('random-5-2')
    expect(continuePuzzleId.value).toBeNull()
    recordRandomCompletion(5, 3, 0, 'random-5-2')
    expect(findProgressId('random-5-')).toBeNull()
  })

  it('is cleared with all progress', () => {
    const { recordRandomCompletion, clearAllProgress, randomStats } = useProgress()
    recordRandomCompletion(5, 3)
    clearAllProgress()
    expect(randomStats.value).toEqual({})
  })
})

describe('useSettings', () => {
  it('applies defaults and saves only changed values', () => {
    const { settings, updateSettings } = useSettings()
    expect(settings.value.showTimer).toBe(true)
    expect(settings.value.requireMarkingEmptyCells).toBe(false)
    updateSettings({ requireMarkingEmptyCells: true })
    expect(settings.value.requireMarkingEmptyCells).toBe(true)
    expect(readStorage(localStorage).data.settings).toEqual({ requireMarkingEmptyCells: true })
  })
})
