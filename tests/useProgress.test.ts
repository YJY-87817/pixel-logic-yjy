import { describe, expect, it } from 'vitest'
import { getAnswerId } from '@/algorithms/progression'
import { readStorage, reloadGameStorage, STORAGE_KEY } from '@/composables/useGameStorage'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { getPuzzleById, REPLACED_PUZZLE_IDS } from '@/data/puzzles'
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

  it('keeps only one saved game for a replace prefix', () => {
    const { saveProgress, progress } = useProgress()
    saveProgress('shared-1', boardWith('filled'), 1, 0, { replacePrefix: 'shared-' })
    saveProgress('p01', boardWith('filled'), 1)
    saveProgress('shared-2', boardWith('filled'), 1, 0, { replacePrefix: 'shared-' })
    expect(Object.keys(progress.value).sort()).toEqual(['p01', 'shared-2'])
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

  describe('when the answer of a built-in puzzle was replaced', () => {
    const record = { bestSeconds: 42, completedAt: '2026-12-01T00:00:00Z' }
    /** Store a full-size saved game, as an earlier version of the game would have. */
    function storeSave(id: string, extra: object = {}, records: object = {}) {
      const { width, height } = getPuzzleById(id)!
      const cells = Array.from({ length: height }, () => '#' + '.'.repeat(width - 1))
      const save = { cells, elapsedSeconds: 9, updatedAt: '2026-12-01T00:00:00Z', ...extra }
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 1, records, progress: { [id]: save }, lastPlayedId: id }),
      )
      reloadGameStorage()
    }

    it.each([...REPLACED_PUZZLE_IDS])('drops an old save of %s', (id) => {
      storeSave(id)
      const { loadProgress, continuePuzzleId, statusOf } = useProgress()
      const puzzle = getPuzzleById(id)!
      expect(loadProgress(puzzle)).toBeNull()
      expect(continuePuzzleId.value).toBeNull()
      expect(statusOf(puzzle)).toBe('new')
    })

    it('keeps the completion record and best time', () => {
      storeSave('p06', {}, { p06: record })
      const { records, progress, statusOf } = useProgress()
      expect(progress.value.p06).toBeUndefined()
      expect(records.value.p06).toEqual(record)
      expect(statusOf(getPuzzleById('p06')!)).toBe('completed')
    })

    it('keeps old saves of puzzles that did not change', () => {
      storeSave('p01')
      expect(useProgress().loadProgress(p01)?.elapsedSeconds).toBe(9)
    })

    it('keeps a new save of a replaced puzzle after a reload', () => {
      const p06 = getPuzzleById('p06')!
      const board: Board = p06.solution.map((row, r) =>
        row.map((_, c) => (r === 0 && c === 0 ? 'filled' : 'unknown')),
      )
      useProgress().saveProgress('p06', board, 5)
      reloadGameStorage()
      expect(useProgress().loadProgress(p06)?.board).toEqual(board)
    })

    it('drops a save whose fingerprint belongs to another answer or is damaged', () => {
      storeSave('p01', { answerId: getAnswerId(p03.solution) })
      expect(useProgress().loadProgress(p01)).toBeNull()
      storeSave('p01', { answerId: 5 })
      expect(useProgress().loadProgress(p01)).toBeNull()
      storeSave('p01', { answerId: getAnswerId(p01.solution) })
      expect(useProgress().loadProgress(p01)).not.toBeNull()
    })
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

  it('makes puzzles of every board size available immediately', () => {
    const { recordCompletion, statusOf } = useProgress()
    expect(statusOf(p03)).toBe('new')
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

describe('useSettings', () => {
  it('applies defaults and saves only changed values', () => {
    const { settings, updateSettings } = useSettings()
    expect(settings.value.showTimer).toBe(true)
    expect(settings.value.soundEnabled).toBe(false)
    updateSettings({ soundEnabled: true })
    expect(settings.value.soundEnabled).toBe(true)
    expect(readStorage(localStorage).data.settings).toEqual({ soundEnabled: true })
  })
})
