import type { Board, CellAction, CellState } from '@/types/game'

/**
 * Next state of a cell after an action.
 * Applying the action that matches the current state clears it; otherwise the cell
 * switches to that action's state, so a cell is never both filled and marked.
 */
export function applyCellAction(state: CellState, action: CellAction): CellState {
  const target: CellState = action === 'fill' ? 'filled' : 'marked'
  return state === target ? 'unknown' : target
}

export function createEmptyBoard(width: number, height: number): Board {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => 'unknown'))
}

/** One drag stroke: every cell it passes that is still in `from` becomes `to`. */
export interface Stroke {
  from: CellState
  to: CellState
}

/**
 * Start a stroke on a cell. The starting cell decides what the whole drag does
 * (fill, unfill, mark or unmark), exactly as a single click on it would.
 */
export function createStroke(startState: CellState, action: CellAction): Stroke {
  return { from: startState, to: applyCellAction(startState, action) }
}

/**
 * State of a cell after a stroke passes over it. Only cells that match the starting
 * cell's original state change, so dragging to fill never erases marks and vice versa.
 */
export function paintCell(state: CellState, stroke: Stroke): CellState {
  return state === stroke.from ? stroke.to : state
}

export interface CellPosition {
  row: number
  col: number
}

/** Where a drag started, where it is now, and which line it is locked to. */
export interface StrokePath {
  start: CellPosition
  last: CellPosition
  /** Set on the first move away from the start cell; the drag then stays on that line. */
  axis: 'row' | 'col' | null
}

export function beginPath(row: number, col: number): StrokePath {
  return { start: { row, col }, last: { row, col }, axis: null }
}

/**
 * Extend a drag to the pointer at (`row`, `col`): the drag stays on the start cell's row or
 * column, and cells skipped by a fast pointer move are included. Returns the newly passed
 * cells in order and updates `path`.
 */
export function extendPath(path: StrokePath, row: number, col: number): CellPosition[] {
  const { start } = path
  if (!path.axis) {
    if (row === start.row && col === start.col) return []
    path.axis = Math.abs(col - start.col) >= Math.abs(row - start.row) ? 'row' : 'col'
  }
  const target = path.axis === 'row' ? { row: start.row, col } : { row, col: start.col }
  const dRow = Math.sign(target.row - path.last.row)
  const dCol = Math.sign(target.col - path.last.col)
  const cells: CellPosition[] = []
  let { row: r, col: c } = path.last
  while (r !== target.row || c !== target.col) {
    r += dRow
    c += dCol
    cells.push({ row: r, col: c })
  }
  path.last = target
  return cells
}
