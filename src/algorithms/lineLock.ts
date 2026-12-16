import type { Board, CellState, Solution } from '@/types/game'
import { getColumn } from './clueGenerator'

/** A line is solved when exactly the cells the answer fills are filled. */
function isLineSolved(line: readonly CellState[], answer: readonly boolean[]): boolean {
  return answer.every((fill, i) => (line[i] === 'filled') === fill)
}

/**
 * Cells that may no longer change: every cell of a solved row or column (D-018).
 * Compared with the answer, not the clues, so a line that only matches its clue stays open.
 */
export function lockedCells(
  board: readonly (readonly CellState[])[],
  solution: Solution,
): boolean[][] {
  const rows = solution.map((answer, r) => isLineSolved(board[r]!, answer))
  const columns = (solution[0] ?? []).map((_, c) =>
    isLineSolved(getColumn(board, c), getColumn(solution, c)),
  )
  return rows.map((rowSolved) => columns.map((columnSolved) => rowSolved || columnSolved))
}

/** The board to save: marks in locked cells are left out, as they are added again on load. */
export function withoutLockedMarks(
  board: readonly (readonly CellState[])[],
  locked: readonly (readonly boolean[])[],
): Board {
  return board.map((line, r) =>
    line.map((cell, c) => (locked[r]?.[c] && cell === 'marked' ? 'unknown' : cell)),
  )
}
