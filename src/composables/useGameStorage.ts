import { reactive, toRaw } from 'vue'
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

function parseEntries<T>(raw: unknown, parse: (v: unknown) => T | null): Record<string, T> {
  const result: Record<string, T> = {}
  if (!isObject(raw)) return result
  for (const [id, value] of Object.entries(raw)) {
    const parsed = parse(value)
    if (parsed) result[id] = parsed
  }
  return result
}

/** Preserve existing level progress while ignoring fields belonging to removed game modes. */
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
      custom: parseEntries(raw.custom, parseCustomPuzzle),
      achievements: parseEntries(raw.achievements, (v) => (typeof v === 'string' ? v : null)),
    },
    writable: true,
  }
}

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

export function useGameStorage() {
  return {
    state,
    persist: () => writable && writeStorage(storage, toRaw(state)),
  }
}

export function reloadGameStorage() {
  const parsed = readStorage(storage)
  Object.assign(state, parsed.data)
  writable = parsed.writable
}
