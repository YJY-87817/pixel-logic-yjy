import type { Board, CellAction, CellState } from '@/types/game'

/**
 * State a cell gets from an action. Actions are explicit tools, not toggles:
 * "fill" always fills and "clear" always empties, however often they are applied.
 */
export function applyCellAction(action: CellAction): CellState {
  return action === 'fill' ? 'filled' : 'unknown'
}

export function createEmptyBoard(width: number, height: number): Board {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => 'unknown'))
}

/** One drag stroke: every cell it passes gets the stroke's state. */
export interface Stroke {
  to: CellState
}

export function createStroke(action: CellAction): Stroke {
  return { to: applyCellAction(action) }
}

/** State of a cell after a stroke passes over it. */
export function paintCell(_state: CellState, stroke: Stroke): CellState {
  return stroke.to
}
