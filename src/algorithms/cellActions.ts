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
