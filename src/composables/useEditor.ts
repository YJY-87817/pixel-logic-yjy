import { computed, readonly, ref, shallowRef } from 'vue'
import { createStroke, paintCell, type Stroke } from '@/algorithms/cellActions'
import type { CellAction } from '@/types/game'
import { generateClues } from '@/algorithms/clueGenerator'
import type { Board, CellState } from '@/types/game'

interface Change {
  row: number
  col: number
  before: CellState
  after: CellState
}

/**
 * Drawing state for the editor. Uses the same tools as play: "fill" draws and "clear" erases,
 * and a drag stays on one row or column.
 */
export function useEditor(initialRows: readonly string[], onChange: (rows: string[]) => void) {
  const height = initialRows.length
  const width = initialRows[0]!.length
  const board = ref<Board>(
    initialRows.map((row) => [...row].map((ch): CellState => (ch === '#' ? 'filled' : 'unknown'))),
  )
  const cursor = ref({ row: 0, col: 0 })
  const undoStack = shallowRef<Change[][]>([])
  const redoStack = shallowRef<Change[][]>([])

  const solution = computed(() => board.value.map((row) => row.map((c) => c === 'filled')))
  const clues = computed(() => generateClues(solution.value))
  const rows = () => board.value.map((row) => row.map((c) => (c === 'filled' ? '#' : '.')).join(''))

  let stroke:
    | (Stroke & {
        start: { row: number; col: number }
        last: { row: number; col: number }
        axis: 'row' | 'col' | null
      })
    | null = null
  let pending: Change[] = []

  const inBounds = (r: number, c: number) => r >= 0 && r < height && c >= 0 && c < width

  function paint(row: number, col: number) {
    if (!stroke) return
    const before = board.value[row]![col]!
    const after = paintCell(before, stroke)
    if (after === before) return
    board.value[row]![col] = after
    pending.push({ row, col, before, after })
  }

  /** Begin drawing (`fill`) or erasing (`clear`) from a cell. */
  function startStroke(row: number, col: number, action: CellAction) {
    if (!inBounds(row, col)) return
    pending = []
    stroke = {
      ...createStroke(action),
      start: { row, col },
      last: { row, col },
      axis: null,
    }
    cursor.value = { row, col }
    paint(row, col)
  }

  function continueStroke(row: number, col: number) {
    if (!stroke || !inBounds(row, col)) return
    const { start } = stroke
    if (!stroke.axis) {
      if (row === start.row && col === start.col) return
      stroke.axis = Math.abs(col - start.col) >= Math.abs(row - start.row) ? 'row' : 'col'
    }
    const target = stroke.axis === 'row' ? { row: start.row, col } : { row, col: start.col }
    let { row: r, col: c } = stroke.last
    const dr = Math.sign(target.row - r)
    const dc = Math.sign(target.col - c)
    while (r !== target.row || c !== target.col) {
      r += dr
      c += dc
      paint(r, c)
    }
    stroke.last = target
    cursor.value = target
  }

  function endStroke() {
    if (!stroke) return
    stroke = null
    commit(pending)
    pending = []
  }

  function commit(step: Change[]) {
    if (step.length === 0) return
    undoStack.value = [...undoStack.value, step]
    redoStack.value = []
    onChange(rows())
  }

  function applyAt(row: number, col: number, action: CellAction) {
    startStroke(row, col, action)
    endStroke()
  }

  function undo() {
    const step = undoStack.value.at(-1)
    if (!step || stroke) return
    undoStack.value = undoStack.value.slice(0, -1)
    for (const ch of [...step].reverse()) board.value[ch.row]![ch.col] = ch.before
    redoStack.value = [...redoStack.value, step]
    onChange(rows())
  }

  function redo() {
    const step = redoStack.value.at(-1)
    if (!step || stroke) return
    redoStack.value = redoStack.value.slice(0, -1)
    for (const ch of step) board.value[ch.row]![ch.col] = ch.after
    undoStack.value = [...undoStack.value, step]
    onChange(rows())
  }

  /** Erase everything, as one undoable step. */
  function clear() {
    const step: Change[] = []
    board.value.forEach((line, r) =>
      line.forEach((cell, c) => {
        if (cell !== 'unknown') {
          step.push({ row: r, col: c, before: cell, after: 'unknown' })
          line[c] = 'unknown'
        }
      }),
    )
    commit(step)
  }

  function setCursor(row: number, col: number) {
    if (inBounds(row, col)) cursor.value = { row, col }
  }

  function moveCursor(dr: number, dc: number) {
    cursor.value = {
      row: Math.min(Math.max(cursor.value.row + dr, 0), height - 1),
      col: Math.min(Math.max(cursor.value.col + dc, 0), width - 1),
    }
  }

  return {
    width,
    height,
    board: readonly(board),
    cursor: readonly(cursor),
    solution,
    clues,
    canUndo: computed(() => undoStack.value.length > 0),
    canRedo: computed(() => redoStack.value.length > 0),
    startStroke,
    continueStroke,
    endStroke,
    applyAt,
    undo,
    redo,
    clear,
    moveCursor,
    setCursor,
  }
}
