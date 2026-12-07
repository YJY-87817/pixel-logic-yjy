/** Player-visible state of a single cell. */
export type CellState = 'unknown' | 'filled' | 'marked'

/** Domain action every input (mouse, touch, keyboard) is translated into. */
export type CellAction = 'fill' | 'mark'

/** Current tool selected in the toolbar; touch and primary click use it. */
export type InputMode = CellAction

export type Difficulty = 'easy' | 'normal' | 'hard'

export type Theme = 'light' | 'dark' | 'contrast'

/** Read-only answer matrix: `true` = filled, `false` = empty. Indexed `[row][column]`. */
export type Solution = readonly (readonly boolean[])[]

/** Player board. Indexed `[row][column]`. */
export type Board = CellState[][]

/** Authoring format for built-in puzzles: `#` = filled, `.` = empty. */
export interface PuzzleSource {
  id: string
  title: string
  difficulty: Difficulty
  rows: readonly string[]
}

export interface PuzzleDefinition {
  id: string
  title: string
  width: number
  height: number
  solution: Solution
  difficulty: Difficulty
}

/** Clues for every row (left to right) and column (top to bottom). An empty line is `[0]`. */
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
  /** Synthesized sound effects; off by default. */
  soundEnabled: boolean
}

/** Completion record for one puzzle. */
export interface PuzzleRecord {
  /** Fastest completion without hints; missing when every completion used hints. */
  bestSeconds?: number
  /** ISO 8601 time of the first completion. */
  completedAt: string
}

/** Unfinished game for one puzzle. Rows use `#` filled, `x` marked, `.` unknown. */
export interface SavedProgress {
  cells: string[]
  elapsedSeconds: number
  /** Hints used so far in this game. */
  hintsUsed?: number
  /** Win rule this game started with; a settings change only affects new games. */
  requireMarkingEmptyCells?: boolean
  /** ISO 8601 time of the last save. */
  updatedAt: string
}

/** Results for random puzzles of one size. */
export interface RandomStats {
  completed: number
  /** Fastest completion without hints. */
  bestSeconds?: number
  /** Recently counted seeds, so replaying the same puzzle is not counted again. */
  recentSeeds?: number[]
}

/** Daily challenge result for one date. */
export interface DailyRecord {
  /** ISO 8601 time of the first completion. */
  completedAt: string
  /** Fastest completion that day without hints. */
  bestSeconds?: number
}

/** A puzzle made in the editor, kept in this browser. */
export interface CustomPuzzle {
  title: string
  /** `#` filled, `.` empty. */
  rows: string[]
  createdAt: string
  updatedAt: string
  /** Fastest completion without hints. */
  bestSeconds?: number
}

/** Endless mode: the run in progress and the longest run. */
export interface EndlessStats {
  /** Puzzles solved in the current run. */
  solved: number
  /** Seed of the current run; `null` when no run is in progress. */
  seed: number | null
  best: number
}

/** Timed mode results for one board size. */
export interface TimedStats {
  attempts: number
  successes: number
  bestSeconds?: number
}

/** How a puzzle appears on the level select page. */
export type PuzzleStatus = 'locked' | 'new' | 'inProgress' | 'completed'

/** Everything the game keeps in the browser. Settings only hold values the player chose. */
export interface GameData {
  settings: Partial<GameSettings>
  records: Record<string, PuzzleRecord>
  progress: Record<string, SavedProgress>
  lastPlayedId: string | null
  /** Random puzzle results, keyed by board size. */
  randomStats: Record<string, RandomStats>
  /** Daily challenge results, keyed by local date `YYYY-MM-DD`. */
  daily: Record<string, DailyRecord>
  /** Puzzles made in the editor, keyed by id. */
  custom: Record<string, CustomPuzzle>
  endless: EndlessStats
  /** Timed mode results, keyed by board size. */
  timed: Record<string, TimedStats>
  /** Unlock time (ISO 8601) of each achievement, keyed by achievement id. */
  achievements: Record<string, string>
}
