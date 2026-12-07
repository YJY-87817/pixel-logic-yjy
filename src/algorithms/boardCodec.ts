import type { Board, CellState } from '@/types/game'

const TO_CHAR: Record<CellState, string> = { unknown: '.', filled: '#' }
const FROM_CHAR: Readonly<Record<string, CellState>> = {
  '.': 'unknown',
  '#': 'filled',
  // Saves from before marks were removed: a mark was an empty cell.
  x: 'unknown',
}

/** Compact form for storage: one string per row. */
export function encodeBoard(board: readonly (readonly CellState[])[]): string[] {
  return board.map((row) => row.map((cell) => TO_CHAR[cell]).join(''))
}

/** Board from its stored form, or `null` if it has the wrong size or an unknown character. */
export function decodeBoard(rows: readonly string[], width: number, height: number): Board | null {
  if (rows.length !== height) return null
  const board: Board = []
  for (const row of rows) {
    const chars = [...row]
    if (chars.length !== width) return null
    const cells = chars.map((ch) => FROM_CHAR[ch])
    if (cells.some((c) => c === undefined)) return null
    board.push(cells as CellState[])
  }
  return board
}

export function isEmptyBoard(board: readonly (readonly CellState[])[]): boolean {
  return board.every((row) => row.every((cell) => cell === 'unknown'))
}
