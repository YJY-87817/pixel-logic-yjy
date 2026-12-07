import { generateClues } from './clueGenerator'
import { solvePuzzle, type SolveStatus } from './puzzleSolver'

export interface UniquenessReport {
  status: SolveStatus | 'empty'
  /** Cells that differ between two found solutions, to show where the puzzle is ambiguous. */
  ambiguous: [number, number][]
}

/** Search budget for checks while editing; larger drawings report `aborted` instead of hanging. */
export const EDITOR_MAX_NODES = 3000

/** Whether a drawing makes a puzzle with exactly one solution. */
export function checkUniqueness(
  solution: readonly (readonly boolean[])[],
  maxNodes = EDITOR_MAX_NODES,
): UniquenessReport {
  if (!solution.some((row) => row.some(Boolean))) return { status: 'empty', ambiguous: [] }
  const result = solvePuzzle(generateClues(solution), { maxNodes })
  const ambiguous: [number, number][] = []
  if (result.status === 'multiple') {
    const [a, b] = result.solutions as [boolean[][], boolean[][]]
    a.forEach((row, r) => row.forEach((v, c) => v !== b[r]![c] && ambiguous.push([r, c])))
  }
  return { status: result.status, ambiguous }
}
