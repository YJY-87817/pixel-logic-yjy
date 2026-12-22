import { reactive, toRaw } from 'vue'
import { ACHIEVEMENTS } from '@/algorithms/achievements'
import { isSaveForPuzzle } from '@/algorithms/progression'
import { getPuzzleById, REPLACED_PUZZLE_IDS } from '@/data/puzzles'
import type {
  CustomPuzzle,
  GameData,
  GameSettings,
  PuzzleRecord,
  SavedProgress,
} from '@/types/game'

export const STORAGE_KEY = 'pixel-logic:v1'
export const SCHEMA_VERSION = 1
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
    custom: {},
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
    (raw.answerId !== undefined && typeof raw.answerId !== 'string')
  ) {
    return null
  }
  return {
    cells: [...(raw.cells as string[])],
    elapsedSeconds: Math.floor(raw.elapsedSeconds),
    ...(raw.hintsUsed ? { hintsUsed: Math.floor(raw.hintsUsed as number) } : {}),
    ...(raw.answerId !== undefined ? { answerId: raw.answerId as string } : {}),
    updatedAt: raw.updatedAt,
  }
}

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

/** Saved-game ids that belonged to removed modes (random, daily, endless, timed). */
const REMOVED_MODE_PREFIXES = ['random-', 'daily-', 'endless-', 'timed-']

/** False for a saved game of a built-in puzzle whose answer has since been replaced. */
function isForCurrentAnswer(id: string, save: SavedProgress): boolean {
  const puzzle = getPuzzleById(id)
  return !puzzle || isSaveForPuzzle(save, puzzle, REPLACED_PUZZLE_IDS)
}

/**
 * Validate stored data of unknown shape. Anything unusable falls back to empty data.
 * Level progress is kept; fields and saved games of removed game modes are ignored.
 */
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
      progress: Object.fromEntries(
        Object.entries(parseEntries(raw.progress, parseProgress)).filter(
          ([id, save]) =>
            !REMOVED_MODE_PREFIXES.some((prefix) => id.startsWith(prefix)) &&
            isForCurrentAnswer(id, save),
        ),
      ),
      lastPlayedId: typeof raw.lastPlayedId === 'string' ? raw.lastPlayedId : null,
      custom: parseEntries(raw.custom, parseCustomPuzzle),
      // Unlock times of achievements that no longer exist are dropped; they are recomputed.
      achievements: Object.fromEntries(
        Object.entries(
          parseEntries(raw.achievements, (v) => (typeof v === 'string' ? v : null)),
        ).filter(([id]) => ACHIEVEMENTS.some((a) => a.id === id)),
      ),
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
