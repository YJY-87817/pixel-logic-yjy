/** Player-visible state of a single cell. */
export type CellState = 'unknown' | 'filled' | 'marked'
export type CellAction = 'fill' | 'mark'
export type InputMode = CellAction
export type Theme = 'light' | 'dark' | 'contrast'
export type Solution = readonly (readonly boolean[])[]
export type Board = CellState[][]

export interface PuzzleSource {
  id: string
  title: string
  rows: readonly string[]
}

export interface PuzzleDefinition {
  id: string
  title: string
  width: number
  height: number
  solution: Solution
}

export interface Clues {
  rows: number[][]
  columns: number[][]
}

export interface SolveOptions {
  requireMarkingEmptyCells?: boolean
}

export interface GameSettings {
  theme: Theme
  showTimer: boolean
  requireMarkingEmptyCells: boolean
  soundEnabled: boolean
}

export interface PuzzleRecord {
  bestSeconds?: number
  completedAt: string
}

export interface SavedProgress {
  cells: string[]
  elapsedSeconds: number
  hintsUsed?: number
  requireMarkingEmptyCells?: boolean
  updatedAt: string
}

export interface CustomPuzzle {
  title: string
  rows: string[]
  createdAt: string
  updatedAt: string
  bestSeconds?: number
}

export type PuzzleStatus = 'new' | 'inProgress' | 'completed'

export interface GameData {
  settings: Partial<GameSettings>
  records: Record<string, PuzzleRecord>
  progress: Record<string, SavedProgress>
  lastPlayedId: string | null
  custom: Record<string, CustomPuzzle>
  achievements: Record<string, string>
}
