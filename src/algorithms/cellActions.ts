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
