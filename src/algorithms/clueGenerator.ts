import type { Clues, Solution } from '@/types/game'

/**
 * Lengths of consecutive filled runs in one line, in order.
 * A line with no filled cell (including an empty line) yields `[0]`.
 */
export function generateLineClues(line: readonly boolean[]): number[] {
  const clues: number[] = []
  let run = 0
  for (const filled of line) {
    if (filled) {
      run += 1
    } else if (run > 0) {
      clues.push(run)
      run = 0
    }
  }
  if (run > 0) clues.push(run)
  return clues.length > 0 ? clues : [0]
}

/** Extract column `index` from a rectangular matrix. */
export function getColumn<T>(matrix: readonly (readonly T[])[], index: number): T[] {
  return matrix.map((row) => row[index] as T)
}

/**
 * Row and column clues for a rectangular solution matrix.
 * Width is taken from the first row; callers validate shape beforehand.
 */
export function generateClues(solution: Solution): Clues {
  const width = solution[0]?.length ?? 0
  return {
    rows: solution.map((row) => generateLineClues(row)),
    columns: Array.from({ length: width }, (_, c) => generateLineClues(getColumn(solution, c))),
  }
}
