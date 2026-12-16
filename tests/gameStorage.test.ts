import { beforeEach, describe, expect, it } from 'vitest'
import {
  emptyData,
  parseData,
  readStorage,
  STORAGE_KEY,
  writeStorage,
} from '@/composables/useGameStorage'

const record = { bestSeconds: 42, completedAt: '2026-01-01T00:00:00Z' }
const progress = { cells: ['#x.', '...'], elapsedSeconds: 7, updatedAt: '2026-01-01T00:00:00Z' }

describe('parseData', () => {
  it('accepts well-formed data and ignores removed mode data', () => {
    const data = {
      schemaVersion: 1,
      settings: { theme: 'dark', showTimer: false, requireMarkingEmptyCells: true },
      records: { p01: record },
      progress: { p02: progress },
      lastPlayedId: 'p02',
      randomStats: { 5: { completed: 1 } },
      daily: { '2026-12-07': { completedAt: 'x' } },
      endless: { solved: 1, seed: 9, best: 1 },
      timed: { 5: { attempts: 1, successes: 1 } },
    }
    expect(parseData(data)).toEqual({
      data: {
        settings: data.settings,
        records: data.records,
        progress: data.progress,
        lastPlayedId: 'p02',
        custom: {},
        achievements: {},
      },
      writable: true,
    })
  })

  it('drops saved games and achievements that belonged to removed features', () => {
    const parsed = parseData({
      schemaVersion: 1,
      progress: {
        p02: progress,
        'random-5x5-123': progress,
        'daily-2026-12-07': progress,
        'endless-9-0': progress,
        'timed-5-1': progress,
        'shared-42': progress,
      },
      achievements: { 'first-clear': 'x', 'easy-all': 'x', 'daily-7': 'x' },
    })
    expect(Object.keys(parsed.data.progress).sort()).toEqual(['p02', 'shared-42'])
    expect(parsed.data.achievements).toEqual({ 'first-clear': 'x' })
  })

  it('reads Phase 1 data that only has a theme', () => {
    expect(parseData({ schemaVersion: 1, settings: { theme: 'light' } }).data).toEqual({
      ...emptyData(),
      settings: { theme: 'light' },
    })
  })

  it('accepts records without a best time and progress with hints', () => {
    const { data } = parseData({
      schemaVersion: 1,
      records: { p01: { completedAt: 'x' } },
      progress: { p02: { ...progress, hintsUsed: 3 }, p03: { ...progress, hintsUsed: -1 } },
    })
    expect(data.records.p01).toEqual({ completedAt: 'x' })
    expect(data.progress.p02!.hintsUsed).toBe(3)
    expect(data.progress.p03).toBeUndefined()
  })

  it('reads the high-contrast theme and sound setting', () => {
    const { data } = parseData({
      schemaVersion: 1,
      settings: { theme: 'contrast', soundEnabled: true },
    })
    expect(data.settings).toEqual({ theme: 'contrast', soundEnabled: true })
  })

  it('drops only the invalid entries', () => {
    const { data } = parseData({
      schemaVersion: 1,
      settings: { theme: 'pink', showTimer: 'yes', requireMarkingEmptyCells: false },
      records: { good: record, bad: { bestSeconds: -1, completedAt: 'x' }, worse: 3 },
      progress: {
        good: progress,
        badChar: { ...progress, cells: ['#?'] },
        badTime: { ...progress, elapsedSeconds: Number.NaN },
      },
      lastPlayedId: 5,
    })
    expect(data.settings).toEqual({ requireMarkingEmptyCells: false })
    expect(Object.keys(data.records)).toEqual(['good'])
    expect(Object.keys(data.progress)).toEqual(['good'])
    expect(data.lastPlayedId).toBeNull()
  })

  it('falls back to empty data for unusable input', () => {
    for (const raw of [null, 'x', [], {}, { schemaVersion: 0, records: { a: record } }]) {
      expect(parseData(raw)).toEqual({ data: emptyData(), writable: true })
    }
  })

  it('does not overwrite data from a newer schema', () => {
    expect(parseData({ schemaVersion: 2, settings: { theme: 'dark' } })).toEqual({
      data: emptyData(),
      writable: false,
    })
  })
})

describe('read/write storage', () => {
  beforeEach(() => localStorage.clear())

  it('writes with the schema version and reads it back', () => {
    const data = { ...emptyData(), records: { p01: record } }
    expect(writeStorage(localStorage, data)).toBe(true)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).schemaVersion).toBe(1)
    expect(readStorage(localStorage).data).toEqual(data)
  })

  it('treats corrupted JSON as empty data', () => {
    localStorage.setItem(STORAGE_KEY, '{oops')
    expect(readStorage(localStorage)).toEqual({ data: emptyData(), writable: true })
  })

  it('handles unavailable or failing storage', () => {
    expect(readStorage(null).writable).toBe(false)
    expect(writeStorage(null, emptyData())).toBe(false)
    const failing = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('quota')
      },
    } as unknown as Storage
    expect(readStorage(failing).data).toEqual(emptyData())
    expect(writeStorage(failing, emptyData())).toBe(false)
  })
})
