import { computed, readonly, ref } from 'vue'
import { createEmptyBoard, createStroke, paintCell, type Stroke } from '@/algorithms/cellActions'
import { generateClues } from '@/algorithms/clueGenerator'
import { isSolved } from '@/algorithms/puzzleValidator'
import type { Board, CellAction, InputMode, PuzzleDefinition, SolveOptions } from '@/types/game'

export interface NonogramOptions extends SolveOptions {
  /** Saved board to continue from. Ignored if its size does not match or it is already solved. */
  initialBoard?: Board
  initialElapsedSeconds?: number
  /** Called after a stroke, reset or other change to the board, for saving. */
  onChange?: () => void
  /** Called once when the puzzle is solved, with the final time in seconds. */
  onComplete?: (elapsedSeconds: number) => void
}
import { useGameTimer } from './useGameTimer'

export interface CursorPosition {
  row: number
  col: number
}

interface ActiveStroke extends Stroke {
  start: CursorPosition
  last: CursorPosition
  /** Set on the first move away from the start cell; the drag then stays on that line. */
  axis: 'row' | 'col' | null
}

/**
 * Game state for one puzzle. The puzzle's solution is only read, never written.
 * Every input (mouse, touch, keyboard) goes through the stroke actions:
 * a click or key press is a stroke of one cell.
 */
export function useNonogram(puzzle: PuzzleDefinition, options: NonogramOptions = {}) {
  const solveOptions: SolveOptions = {
    requireMarkingEmptyCells: options.requireMarkingEmptyCells,
  }
  const clues = generateClues(puzzle.solution)
  const restored = usableInitialBoard(puzzle, options.initialBoard, solveOptions)
  const board = ref<Board>(restored ?? createEmptyBoard(puzzle.width, puzzle.height))
  const mode = ref<InputMode>('fill')
  const cursor = ref<CursorPosition>({ row: 0, col: 0 })
  const completed = ref(false)
  const timer = useGameTimer(restored ? (options.initialElapsedSeconds ?? 0) : 0)

  const filledCount = computed(() => board.value.flat().filter((c) => c === 'filled').length)

  const inBounds = (row: number, col: number) =>
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row < puzzle.height &&
    col >= 0 &&
    col < puzzle.width

  let stroke: ActiveStroke | null = null
  /** Whether the current stroke changed any cell, so `onChange` fires only when needed. */
  let changed = false

  /** Change one cell with the active stroke, then check for completion. */
  function paint(row: number, col: number) {
    if (!stroke || completed.value) return
    const line = board.value[row]!
    const next = paintCell(line[col]!, stroke)
    if (next === line[col]) return
    line[col] = next
    timer.start()
    changed = true
    if (isSolved(board.value, puzzle.solution, solveOptions)) {
      completed.value = true
      timer.stop()
      stroke = null
      options.onComplete?.(timer.elapsedSeconds.value)
    }
  }

  /** Begin a drag on a cell; the cell itself changes immediately. */
  function startStroke(row: number, col: number, action: CellAction) {
    if (completed.value || !inBounds(row, col)) return
    changed = false
    stroke = {
      ...createStroke(board.value[row]![col]!, action),
      start: { row, col },
      last: { row, col },
      axis: null,
    }
    cursor.value = { row, col }
    paint(row, col)
  }

  /**
   * Extend the drag to a cell. The drag is locked to the start cell's row or column,
   * and cells skipped by a fast pointer move are filled in as well.
   */
  function continueStroke(row: number, col: number) {
    if (!stroke || !inBounds(row, col)) return
    const { start } = stroke
    if (!stroke.axis) {
      if (row === start.row && col === start.col) return
      stroke.axis = Math.abs(col - start.col) >= Math.abs(row - start.row) ? 'row' : 'col'
    }
    const target = stroke.axis === 'row' ? { row: start.row, col } : { row, col: start.col }
    const from = stroke.last
    const dRow = Math.sign(target.row - from.row)
    const dCol = Math.sign(target.col - from.col)
    let r = from.row
    let c = from.col
    while (r !== target.row || c !== target.col) {
      r += dRow
      c += dCol
      paint(r, c)
      if (!stroke) break
    }
    if (stroke) stroke.last = target
    cursor.value = target
    // The stroke may have ended by completing the puzzle.
    if (!stroke && changed) endStroke()
  }

  function endStroke() {
    stroke = null
    if (!changed) return
    changed = false
    // A finishing stroke reports through onComplete instead.
    if (!completed.value) options.onChange?.()
  }

  /** Apply an action to one cell. Ignored once the puzzle is completed or out of bounds. */
  function applyAction(row: number, col: number, action: CellAction) {
    startStroke(row, col, action)
    endStroke()
  }

  function setCursor(row: number, col: number) {
    if (inBounds(row, col)) cursor.value = { row, col }
  }

  /** Move the cursor by a delta, clamped to the board edges. */
  function moveCursor(dRow: number, dCol: number) {
    const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max - 1)
    cursor.value = {
      row: clamp(cursor.value.row + dRow, puzzle.height),
      col: clamp(cursor.value.col + dCol, puzzle.width),
    }
  }

  function applyAtCursor(action: CellAction) {
    applyAction(cursor.value.row, cursor.value.col, action)
  }

  function setMode(next: InputMode) {
    mode.value = next
  }

  function toggleMode() {
    mode.value = mode.value === 'fill' ? 'mark' : 'fill'
  }

  /** Clear the player's board and timer; the puzzle itself is untouched. */
  function reset() {
    stroke = null
    board.value = createEmptyBoard(puzzle.width, puzzle.height)
    completed.value = false
    timer.reset()
    options.onChange?.()
  }

  return {
    puzzle,
    clues,
    board: readonly(board),
    mode: readonly(mode),
    cursor: readonly(cursor),
    completed: readonly(completed),
    filledCount,
    elapsedSeconds: timer.elapsedSeconds,
    applyAction,
    startStroke,
    continueStroke,
    endStroke,
    applyAtCursor,
    setCursor,
    moveCursor,
    setMode,
    toggleMode,
    reset,
  }
}

function usableInitialBoard(
  puzzle: PuzzleDefinition,
  board: Board | undefined,
  solveOptions: SolveOptions,
): Board | null {
  if (
    !board ||
    board.length !== puzzle.height ||
    board.some((row) => row.length !== puzzle.width) ||
    isSolved(board, puzzle.solution, solveOptions)
  ) {
    return null
  }
  return board.map((row) => [...row])
}
