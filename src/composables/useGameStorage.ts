import { reactive, toRaw } from 'vue'
import type {
  CustomPuzzle,
  DailyRecord,
  EndlessStats,
  GameData,
  GameSettings,
  PuzzleRecord,
  RandomStats,
  SavedProgress,
  TimedStats,
} from '@/types/game'

export const STORAGE_KEY = 'pixel-logic:v1'
export const SCHEMA_VERSION = 1
/** Random puzzle seeds remembered per size to ignore replays. */
export const RECENT_SEEDS = 50

export type { GameData } from '@/types/game'

export interface ParsedData {
  data: GameData
  /** False when the stored data is from a newer schema: it is left untouched. */
  writable: boolean
}

export function emptyData(): GameData {
  return {
    settings: {},
    records: {},
    progress: {},
    lastPlayedId: null,
    randomStats: {},
    daily: {},
    custom: {},
    endless: { solved: 0, seed: null, best: 0 },
    timed: {},
    achievements: {},
  }
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const isSeconds = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0

function parseSettings(raw: unknown): Partial<GameSettings> {
  if (!isObject(raw)) return {}
  const settings: Partial<GameSettings> = {}
  if (raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'contrast') {
    settings.theme = raw.theme
  }
  if (typeof raw.soundEnabled === 'boolean') settings.soundEnabled = raw.soundEnabled
  if (typeof raw.showTimer === 'boolean') settings.showTimer = raw.showTimer
  if (typeof raw.requireMarkingEmptyCells === 'boolean') {
    settings.requireMarkingEmptyCells = raw.requireMarkingEmptyCells
  }
  return settings
}

function parseRecord(raw: unknown): PuzzleRecord | null {
  if (!isObject(raw) || typeof raw.completedAt !== 'string') return null
  if (raw.bestSeconds === undefined) return { completedAt: raw.completedAt }
  if (!isSeconds(raw.bestSeconds)) return null
  return { bestSeconds: Math.floor(raw.bestSeconds), completedAt: raw.completedAt }
}

function parseProgress(raw: unknown): SavedProgress | null {
  if (
    !isObject(raw) ||
    !Array.isArray(raw.cells) ||
    !raw.cells.every((row) => typeof row === 'string' && /^[#x.]*$/.test(row)) ||
    !isSeconds(raw.elapsedSeconds) ||
    typeof raw.updatedAt !== 'string' ||
    (raw.hintsUsed !== undefined && !isSeconds(raw.hintsUsed)) ||
    (raw.requireMarkingEmptyCells !== undefined &&
      typeof raw.requireMarkingEmptyCells !== 'boolean')
  ) {
    return null
  }
  return {
    cells: [...(raw.cells as string[])],
    elapsedSeconds: Math.floor(raw.elapsedSeconds),
    ...(raw.hintsUsed ? { hintsUsed: Math.floor(raw.hintsUsed as number) } : {}),
    ...(raw.requireMarkingEmptyCells === true ? { requireMarkingEmptyCells: true } : {}),
    updatedAt: raw.updatedAt,
  }
}

function parseRandomStats(raw: unknown): RandomStats | null {
  if (!isObject(raw) || !isSeconds(raw.completed)) return null
  if (raw.bestSeconds !== undefined && !isSeconds(raw.bestSeconds)) return null
  const recent = Array.isArray(raw.recentSeeds)
    ? raw.recentSeeds.filter((s): s is number => Number.isInteger(s) && (s as number) >= 0)
    : []
  return {
    completed: Math.floor(raw.completed),
    ...(recent.length > 0 ? { recentSeeds: recent.slice(-RECENT_SEEDS) } : {}),
    ...(raw.bestSeconds !== undefined
      ? { bestSeconds: Math.floor(raw.bestSeconds as number) }
      : {}),
  }
}

/** Daily records use the same shape as puzzle records. */
const parseDailyRecord = (raw: unknown): DailyRecord | null => parseRecord(raw)

function parseCustomPuzzle(raw: unknown): CustomPuzzle | null {
  if (
    !isObject(raw) ||
    typeof raw.title !== 'string' ||
    typeof raw.createdAt !== 'string' ||
    typeof raw.updatedAt !== 'string' ||
    !Array.isArray(raw.rows) ||
    raw.rows.length < 1 ||
    raw.rows.length > 30
  ) {
    return null
  }
  const rows = raw.rows as unknown[]
  const width = typeof rows[0] === 'string' ? rows[0].length : 0
  if (
    width < 1 ||
    width > 30 ||
    !rows.every((row) => typeof row === 'string' && row.length === width && /^[#.]+$/.test(row))
  ) {
    return null
  }
  if (raw.bestSeconds !== undefined && !isSeconds(raw.bestSeconds)) return null
  return {
    title: raw.title,
    rows: [...(rows as string[])],
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    ...(raw.bestSeconds !== undefined
      ? { bestSeconds: Math.floor(raw.bestSeconds as number) }
      : {}),
  }
}

function parseEndless(raw: unknown): EndlessStats {
  if (!isObject(raw)) return { solved: 0, seed: null, best: 0 }
  const seed =
    typeof raw.seed === 'number' && Number.isInteger(raw.seed) && raw.seed >= 0 ? raw.seed : null
  // A run count means nothing without its run.
  const solved = seed !== null && isSeconds(raw.solved) ? Math.floor(raw.solved) : 0
  const best = isSeconds(raw.best) ? Math.floor(raw.best) : 0
  return { solved, seed, best: Math.max(best, solved) }
}

function parseTimed(raw: unknown): TimedStats | null {
  if (!isObject(raw) || !isSeconds(raw.attempts) || !isSeconds(raw.successes)) return null
  if (raw.successes > raw.attempts) return null
  if (raw.bestSeconds !== undefined && !isSeconds(raw.bestSeconds)) return null
  return {
    attempts: Math.floor(raw.attempts),
    successes: Math.floor(raw.successes),
    ...(raw.bestSeconds !== undefined
      ? { bestSeconds: Math.floor(raw.bestSeconds as number) }
      : {}),
  }
}

/** Keep only the entries that parse; one bad entry does not discard the rest. */
function parseEntries<T>(raw: unknown, parse: (v: unknown) => T | null): Record<string, T> {
  const result: Record<string, T> = {}
  if (!isObject(raw)) return result
  for (const [id, value] of Object.entries(raw)) {
    const parsed = parse(value)
    if (parsed) result[id] = parsed
  }
  return result
}

/** Validate stored data of unknown shape. Anything unusable falls back to empty data. */
export function parseData(raw: unknown): ParsedData {
  if (!isObject(raw) || typeof raw.schemaVersion !== 'number') {
    return { data: emptyData(), writable: true }
  }
  if (raw.schemaVersion > SCHEMA_VERSION) return { data: emptyData(), writable: false }
  if (raw.schemaVersion !== SCHEMA_VERSION) return { data: emptyData(), writable: true }
  return {
    data: {
      settings: parseSettings(raw.settings),
      records: parseEntries(raw.records, parseRecord),
      progress: parseEntries(raw.progress, parseProgress),
      lastPlayedId: typeof raw.lastPlayedId === 'string' ? raw.lastPlayedId : null,
      randomStats: parseEntries(raw.randomStats, parseRandomStats),
      daily: Object.fromEntries(
        Object.entries(parseEntries(raw.daily, parseDailyRecord)).filter(([key]) =>
          /^\d{4}-\d{2}-\d{2}$/.test(key),
        ),
      ),
      custom: parseEntries(raw.custom, parseCustomPuzzle),
      endless: parseEndless(raw.endless),
      timed: parseEntries(raw.timed, parseTimed),
      achievements: parseEntries(raw.achievements, (v) => (typeof v === 'string' ? v : null)),
    },
    writable: true,
  }
}

/** LocalStorage, or `null` when the browser blocks it (e.g. some private modes). */
export function defaultStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function readStorage(storage: Storage | null): ParsedData {
  if (!storage) return { data: emptyData(), writable: false }
  try {
    const raw = storage.getItem(STORAGE_KEY)
    return raw ? parseData(JSON.parse(raw)) : { data: emptyData(), writable: true }
  } catch {
    return { data: emptyData(), writable: true }
  }
}

/** Returns false when storage is unavailable or full. */
export function writeStorage(storage: Storage | null, data: GameData): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...data }))
    return true
  } catch {
    return false
  }
}

const storage = defaultStorage()
const initial = readStorage(storage)
const state = reactive<GameData>(initial.data)
let writable = initial.writable

/**
 * App-wide saved data, loaded once. Change `state`, then call `persist()`.
 * Without working storage the game still runs; changes just are not kept.
 */
export function useGameStorage() {
  return {
    state,
    persist: () => writable && writeStorage(storage, toRaw(state)),
  }
}

/** Re-read storage into the shared state. Used by tests and after external changes. */
export function reloadGameStorage() {
  const parsed = readStorage(storage)
  Object.assign(state, parsed.data)
  writable = parsed.writable
}
