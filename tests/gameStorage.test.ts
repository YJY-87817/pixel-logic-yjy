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
  it('accepts well-formed data', () => {
    const data = {
      schemaVersion: 1,
      settings: { theme: 'dark', showTimer: false },
      records: { p01: record },
      progress: { p02: progress },
      lastPlayedId: 'p02',
    }
    expect(parseData(data)).toEqual({
      data: {
        settings: data.settings,
        records: data.records,
        progress: data.progress,
        lastPlayedId: 'p02',
        randomStats: {},
        daily: {},
        custom: {},
        endless: { solved: 0, seed: null, best: 0 },
        timed: {},
        achievements: {},
      },
      writable: true,
    })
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

  it('reads random stats and drops invalid ones', () => {
    const { data } = parseData({
      schemaVersion: 1,
      randomStats: {
        5: { completed: 2, bestSeconds: 9 },
        10: { completed: 1 },
        15: { completed: -1 },
      },
    })
    expect(data.randomStats).toEqual({ 5: { completed: 2, bestSeconds: 9 }, 10: { completed: 1 } })
  })

  it('reads daily records keyed by date only', () => {
    const { data } = parseData({
      schemaVersion: 1,
      daily: {
        '2026-12-07': { completedAt: 'x', bestSeconds: 60 },
        '2026-12-08': { completedAt: 'x' },
        tomorrow: { completedAt: 'x' },
        '2026-12-09': { bestSeconds: 3 },
      },
    })
    expect(Object.keys(data.daily)).toEqual(['2026-12-07', '2026-12-08'])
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
    // Invalid values and the removed mark-all setting are dropped.
    expect(data.settings).toEqual({})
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
