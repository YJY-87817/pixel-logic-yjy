import { computed, readonly, ref } from 'vue'
import { createEmptyBoard, createStroke, paintCell, type Stroke } from '@/algorithms/cellActions'
import { generateClues } from '@/algorithms/clueGenerator'
import { isSolved } from '@/algorithms/puzzleValidator'
import type { Board, CellAction, InputMode, PuzzleDefinition, SolveOptions } from '@/types/game'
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
export function useNonogram(puzzle: PuzzleDefinition, solveOptions: SolveOptions = {}) {
  const clues = generateClues(puzzle.solution)
  const board = ref<Board>(createEmptyBoard(puzzle.width, puzzle.height))
  const mode = ref<InputMode>('fill')
  const cursor = ref<CursorPosition>({ row: 0, col: 0 })
  const completed = ref(false)
  const timer = useGameTimer()

  const filledCount = computed(() => board.value.flat().filter((c) => c === 'filled').length)

  const inBounds = (row: number, col: number) =>
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row < puzzle.height &&
    col >= 0 &&
    col < puzzle.width

  let stroke: ActiveStroke | null = null

  /** Change one cell with the active stroke, then check for completion. */
  function paint(row: number, col: number) {
    if (!stroke || completed.value) return
    const line = board.value[row]!
    const next = paintCell(line[col]!, stroke)
    if (next === line[col]) return
    line[col] = next
    timer.start()
    if (isSolved(board.value, puzzle.solution, solveOptions)) {
      completed.value = true
      timer.stop()
      stroke = null
    }
  }

  /** Begin a drag on a cell; the cell itself changes immediately. */
  function startStroke(row: number, col: number, action: CellAction) {
    if (completed.value || !inBounds(row, col)) return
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
  }

  function endStroke() {
    stroke = null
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
