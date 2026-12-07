import type { GameSettings, Theme } from '@/types/game'

export const STORAGE_KEY = 'pixel-logic:v1'
export const SCHEMA_VERSION = 1

interface StoredData {
  schemaVersion: number
  settings: Partial<GameSettings>
}

const isTheme = (v: unknown): v is Theme => v === 'light' || v === 'dark'

/** LocalStorage, or `null` when the browser blocks it (e.g. some private modes). */
function defaultStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** Parsed data, or `null` when missing, unreadable, malformed or from another schema version. */
function readData(storage: Storage | null): StoredData | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data: unknown = JSON.parse(raw)
    if (
      typeof data !== 'object' ||
      data === null ||
      (data as StoredData).schemaVersion !== SCHEMA_VERSION ||
      typeof (data as StoredData).settings !== 'object' ||
      (data as StoredData).settings === null
    ) {
      return null
    }
    return data as StoredData
  } catch {
    return null
  }
}

/** Saved settings. Fields that are missing or invalid are left out, so callers apply defaults. */
export function loadSettings(storage: Storage | null = defaultStorage()): Partial<GameSettings> {
  const settings = readData(storage)?.settings ?? {}
  return isTheme(settings.theme) ? { theme: settings.theme } : {}
}

/** Merge and save settings. Returns false when storage is unavailable or full. */
export function saveSettings(
  patch: Partial<GameSettings>,
  storage: Storage | null = defaultStorage(),
): boolean {
  if (!storage) return false
  const current = readData(storage)
  const data: StoredData = {
    ...current,
    schemaVersion: SCHEMA_VERSION,
    settings: { ...current?.settings, ...patch },
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
