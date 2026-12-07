import type { CellState, Solution, SolveOptions } from '@/types/game'
import { generateLineClues } from './clueGenerator'

export interface HintCell {
  row: number
  col: number
  /** The state the cell should have. */
  state: CellState
}

/**
 * The state a cell must change to, or `null` when it is already acceptable under the win rule.
 * A wrongly filled empty cell is revealed as `marked`, so the hint also shows it is empty.
 */
export function correctStateFor(
  current: CellState,
  shouldFill: boolean,
  options: SolveOptions = {},
): CellState | null {
  if (shouldFill) return current === 'filled' ? null : 'filled'
  if (options.requireMarkingEmptyCells) return current === 'marked' ? null : 'marked'
  return current === 'filled' ? 'marked' : null
}

/**
 * A cell to reveal: the first wrong cell in the cursor's row, then its column,
 * then anywhere on the board (row by row). `null` when nothing is wrong.
 */
export function findHintCell(
  board: readonly (readonly CellState[])[],
  solution: Solution,
  cursor: { row: number; col: number },
  options: SolveOptions = {},
): HintCell | null {
  const check = (row: number, col: number): HintCell | null => {
    const state = correctStateFor(board[row]![col]!, solution[row]![col]!, options)
    return state ? { row, col, state } : null
  }
  const height = solution.length
  const width = solution[0]?.length ?? 0

  for (let c = 0; c < width; c++) {
    const hit = check(cursor.row, c)
    if (hit) return hit
  }
  for (let r = 0; r < height; r++) {
    const hit = check(r, cursor.col)
    if (hit) return hit
  }
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const hit = check(r, c)
      if (hit) return hit
    }
  }
  return null
}

/** Whether the filled cells of a line already match its clue. Says nothing about the answer. */
export function isLineSatisfied(line: readonly CellState[], clue: readonly number[]): boolean {
  const actual = generateLineClues(line.map((cell) => cell === 'filled'))
  return actual.length === clue.length && actual.every((n, i) => n === clue[i])
}
