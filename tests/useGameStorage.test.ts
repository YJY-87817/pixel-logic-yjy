import { beforeEach, describe, expect, it } from 'vitest'
import { loadSettings, saveSettings, STORAGE_KEY } from '@/composables/useGameStorage'

describe('game storage', () => {
  beforeEach(() => localStorage.clear())

  it('returns no settings when nothing is stored', () => {
    expect(loadSettings(localStorage)).toEqual({})
  })

  it('saves and loads the theme with a schema version', () => {
    expect(saveSettings({ theme: 'dark' }, localStorage)).toBe(true)
    expect(loadSettings(localStorage)).toEqual({ theme: 'dark' })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).schemaVersion).toBe(1)
  })

  it('falls back to defaults on corrupted data', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadSettings(localStorage)).toEqual({})
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, settings: null }))
    expect(loadSettings(localStorage)).toEqual({})
  })

  it('ignores data from another schema version', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, settings: { theme: 'dark' } }),
    )
    expect(loadSettings(localStorage)).toEqual({})
  })

  it('drops invalid field values', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, settings: { theme: 'pink' } }),
    )
    expect(loadSettings(localStorage)).toEqual({})
  })

  it('keeps other stored fields when saving', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, settings: { theme: 'light' }, progress: { a: 1 } }),
    )
    saveSettings({ theme: 'dark' }, localStorage)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).progress).toEqual({ a: 1 })
  })

  it('handles unavailable or failing storage', () => {
    expect(loadSettings(null)).toEqual({})
    expect(saveSettings({ theme: 'dark' }, null)).toBe(false)
    const failing = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('quota')
      },
    } as unknown as Storage
    expect(loadSettings(failing)).toEqual({})
    expect(saveSettings({ theme: 'dark' }, failing)).toBe(false)
  })
})
