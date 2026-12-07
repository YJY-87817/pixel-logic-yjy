/** Player-visible state of a single cell. */
export type CellState = 'unknown' | 'filled' | 'marked'

/** Domain action every input (mouse, touch, keyboard) is translated into. */
export type CellAction = 'fill' | 'mark'

/** Current tool selected in the toolbar; touch and primary click use it. */
export type InputMode = CellAction

export type Difficulty = 'easy' | 'normal' | 'hard'

export type Theme = 'light' | 'dark'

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
}
