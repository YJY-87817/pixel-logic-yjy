import { computed, readonly, ref } from 'vue'
import { applyCellAction, createEmptyBoard } from '@/algorithms/cellActions'
import { generateClues } from '@/algorithms/clueGenerator'
import { isSolved } from '@/algorithms/puzzleValidator'
import type { Board, CellAction, InputMode, PuzzleDefinition, SolveOptions } from '@/types/game'
import { useGameTimer } from './useGameTimer'

export interface CursorPosition {
  row: number
  col: number
}

/**
 * Game state for one puzzle. The puzzle's solution is only read, never written.
 * Every input (mouse, touch, keyboard) goes through `applyAction`.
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

  /** Apply an action to one cell. Ignored once the puzzle is completed or out of bounds. */
  function applyAction(row: number, col: number, action: CellAction) {
    if (completed.value || !inBounds(row, col)) return
    const line = board.value[row]!
    line[col] = applyCellAction(line[col]!, action)
    timer.start()
    if (isSolved(board.value, puzzle.solution, solveOptions)) {
      completed.value = true
      timer.stop()
    }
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
    applyAtCursor,
    setCursor,
    moveCursor,
    setMode,
    toggleMode,
    reset,
  }
}
