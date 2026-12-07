import { computed, readonly, ref, shallowRef } from 'vue'
import { createEmptyBoard, createStroke, paintCell, type Stroke } from '@/algorithms/cellActions'
import { generateClues } from '@/algorithms/clueGenerator'
import { findHintCell } from '@/algorithms/hints'
import { isSolved } from '@/algorithms/puzzleValidator'
import type {
  Board,
  CellAction,
  CellState,
  InputMode,
  PuzzleDefinition,
  SolveOptions,
} from '@/types/game'
import { useGameTimer } from './useGameTimer'

export interface NonogramOptions extends SolveOptions {
  /** Saved board to continue from. Ignored if its size does not match or it is already solved. */
  initialBoard?: Board
  initialElapsedSeconds?: number
  initialHintsUsed?: number
  /** Start the timer right away instead of on the first move (timed games). */
  autoStart?: boolean
  /** Called after a stroke, undo, redo, hint or reset changed the board, for saving. */
  onChange?: () => void
  /** Called once when the puzzle is solved. */
  onComplete?: (result: { elapsedSeconds: number; hintsUsed: number }) => void
}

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

/** One cell change. A history step is every change made by one stroke or hint. */
interface CellChange {
  row: number
  col: number
  before: CellState
  after: CellState
  /** The change was a revealed hint, shown with a marker until the cell changes again. */
  hint?: boolean
}

/**
 * Game state for one puzzle. The puzzle's solution is only read, never written.
 * Every input (mouse, touch, keyboard) goes through the stroke actions:
 * a click or key press is a stroke of one cell. Each stroke is one undo step.
 */
export function useNonogram(puzzle: PuzzleDefinition, options: NonogramOptions = {}) {
  const solveOptions: SolveOptions = {
    requireMarkingEmptyCells: options.requireMarkingEmptyCells,
  }
  const clues = generateClues(puzzle.solution)
  const restored = usableInitialBoard(puzzle, options.initialBoard, solveOptions)
  const board = ref<Board>(restored ?? createEmptyBoard(puzzle.width, puzzle.height))
  const hinted = ref<boolean[][]>(emptyFlags(puzzle))
  const mode = ref<InputMode>('fill')
  const cursor = ref<CursorPosition>({ row: 0, col: 0 })
  const completed = ref(false)
  /** Locked from outside (e.g. time ran out): no more input, timer stopped. */
  const locked = ref(false)
  const finished = computed(() => completed.value || locked.value)
  const hintsUsed = ref(restored ? Math.max(0, Math.floor(options.initialHintsUsed ?? 0)) : 0)
  const timer = useGameTimer(restored ? (options.initialElapsedSeconds ?? 0) : 0)
  if (options.autoStart) timer.start()

  const undoStack = shallowRef<CellChange[][]>([])
  const redoStack = shallowRef<CellChange[][]>([])

  const filledCount = computed(() => board.value.flat().filter((c) => c === 'filled').length)
  const canUndo = computed(() => !finished.value && undoStack.value.length > 0)
  const canRedo = computed(() => !finished.value && redoStack.value.length > 0)

  const inBounds = (row: number, col: number) =>
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row < puzzle.height &&
    col >= 0 &&
    col < puzzle.width

  let stroke: ActiveStroke | null = null
  /** Changes made by the stroke in progress. */
  let pending: CellChange[] = []

  function setCell(row: number, col: number, state: CellState, hint = false) {
    board.value[row]![col] = state
    hinted.value[row]![col] = hint
  }

  /** Complete the game if the board is solved. Returns whether it just completed. */
  function checkCompletion(): boolean {
    if (finished.value || !isSolved(board.value, puzzle.solution, solveOptions)) return false
    completed.value = true
    timer.stop()
    stroke = null
    options.onComplete?.({ elapsedSeconds: timer.elapsedSeconds.value, hintsUsed: hintsUsed.value })
    return true
  }

  /** Store a finished step and report it. */
  function commit(step: CellChange[], justCompleted: boolean) {
    if (step.length === 0) return
    undoStack.value = [...undoStack.value, step]
    redoStack.value = []
    // A finishing step reports through onComplete instead.
    if (!justCompleted) options.onChange?.()
  }

  /** Change one cell with the active stroke, then check for completion. */
  function paint(row: number, col: number) {
    if (!stroke || finished.value) return
    const before = board.value[row]![col]!
    const after = paintCell(before, stroke)
    if (after === before) return
    setCell(row, col, after)
    pending.push({ row, col, before, after })
    timer.start()
    if (checkCompletion()) finishStroke(true)
  }

  function finishStroke(justCompleted = false) {
    stroke = null
    const step = pending
    pending = []
    commit(step, justCompleted)
  }

  /** Begin a drag on a cell; the cell itself changes immediately. */
  function startStroke(row: number, col: number, action: CellAction) {
    if (finished.value || !inBounds(row, col)) return
    pending = []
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
    if (stroke) finishStroke()
  }

  /** Apply an action to one cell. Ignored once the puzzle is completed or out of bounds. */
  function applyAction(row: number, col: number, action: CellAction) {
    startStroke(row, col, action)
    endStroke()
  }

  /** Undo the last step. Not available during a drag or after completion. */
  function undo() {
    if (stroke || !canUndo.value) return
    const step = undoStack.value[undoStack.value.length - 1]!
    undoStack.value = undoStack.value.slice(0, -1)
    for (const change of [...step].reverse()) setCell(change.row, change.col, change.before)
    redoStack.value = [...redoStack.value, step]
    moveCursorTo(step[0]!)
    options.onChange?.()
  }

  function redo() {
    if (stroke || !canRedo.value) return
    const step = redoStack.value[redoStack.value.length - 1]!
    redoStack.value = redoStack.value.slice(0, -1)
    for (const change of step) setCell(change.row, change.col, change.after, change.hint)
    undoStack.value = [...undoStack.value, step]
    moveCursorTo(step[0]!)
    if (!checkCompletion()) options.onChange?.()
  }

  /**
   * Reveal one wrong cell (see `findHintCell`) as its own undo step.
   * The hint count stays even if the hint is undone. Returns the revealed cell.
   */
  function hint(): CursorPosition | null {
    if (stroke || finished.value) return null
    const found = findHintCell(board.value, puzzle.solution, cursor.value, solveOptions)
    if (!found) return null
    const before = board.value[found.row]![found.col]!
    setCell(found.row, found.col, found.state, true)
    hintsUsed.value += 1
    moveCursorTo(found)
    timer.start()
    commit(
      [{ row: found.row, col: found.col, before, after: found.state, hint: true }],
      checkCompletion(),
    )
    return { row: found.row, col: found.col }
  }

  function moveCursorTo({ row, col }: CursorPosition) {
    cursor.value = { row, col }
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

  /**
   * Clear the board, timer and history; the puzzle itself is untouched.
   * Hints used on an unfinished game still count, so reset cannot hide them;
   * after completion a reset starts a fresh game.
   */
  function reset() {
    stroke = null
    pending = []
    if (finished.value) hintsUsed.value = 0
    board.value = createEmptyBoard(puzzle.width, puzzle.height)
    hinted.value = emptyFlags(puzzle)
    undoStack.value = []
    redoStack.value = []
    completed.value = false
    locked.value = false
    timer.reset()
    options.onChange?.()
  }

  /** Stop the game without completing it, e.g. when a time limit runs out. */
  function lock() {
    if (finished.value) return
    stroke = null
    pending = []
    locked.value = true
    timer.stop()
  }

  return {
    puzzle,
    clues,
    board: readonly(board),
    hinted: readonly(hinted),
    mode: readonly(mode),
    cursor: readonly(cursor),
    completed: readonly(completed),
    locked: readonly(locked),
    finished,
    hintsUsed: readonly(hintsUsed),
    filledCount,
    canUndo,
    canRedo,
    elapsedSeconds: timer.elapsedSeconds,
    applyAction,
    startStroke,
    continueStroke,
    endStroke,
    undo,
    redo,
    hint,
    applyAtCursor,
    setCursor,
    moveCursor,
    setMode,
    toggleMode,
    reset,
    lock,
  }
}

function emptyFlags(puzzle: PuzzleDefinition): boolean[][] {
  return Array.from({ length: puzzle.height }, () => Array<boolean>(puzzle.width).fill(false))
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
