import type { Board, PuzzleDefinition, Solution, SolveOptions } from '@/types/game'

/**
 * Structural problems with a puzzle definition. An empty array means valid.
 * Accepts `unknown` so it can guard data that did not come from typed code.
 */
export function validatePuzzleDefinition(puzzle: unknown): string[] {
  if (typeof puzzle !== 'object' || puzzle === null) return ['puzzle must be an object']
  const p = puzzle as Record<string, unknown>
  const errors: string[] = []

  if (typeof p.id !== 'string' || p.id.trim() === '') errors.push('id must be a non-empty string')
  if (typeof p.title !== 'string' || p.title.trim() === '') {
    errors.push('title must be a non-empty string')
  }
  if (!['easy', 'normal', 'hard'].includes(p.difficulty as string)) {
    errors.push('difficulty must be easy, normal or hard')
  }

  const widthOk = Number.isInteger(p.width) && (p.width as number) > 0
  const heightOk = Number.isInteger(p.height) && (p.height as number) > 0
  if (!widthOk) errors.push('width must be a positive integer')
  if (!heightOk) errors.push('height must be a positive integer')

  if (!Array.isArray(p.solution)) {
    errors.push('solution must be an array')
    return errors
  }
  if (heightOk && p.solution.length !== p.height) {
    errors.push(`solution has ${p.solution.length} rows, expected ${p.height}`)
  }
  p.solution.forEach((row: unknown, r: number) => {
    if (!Array.isArray(row)) {
      errors.push(`row ${r} must be an array`)
      return
    }
    if (widthOk && row.length !== p.width) {
      errors.push(`row ${r} has ${row.length} cells, expected ${p.width}`)
    }
    if (!row.every((cell) => typeof cell === 'boolean')) {
      errors.push(`row ${r} contains a non-boolean cell`)
    }
  })
  return errors
}

/** IDs that appear more than once, each listed once. */
export function findDuplicateIds(puzzles: readonly Pick<PuzzleDefinition, 'id'>[]): string[] {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const { id } of puzzles) {
    if (seen.has(id)) duplicates.add(id)
    seen.add(id)
  }
  return [...duplicates]
}

/**
 * Whether the player's board solves the puzzle.
 * By default only filled cells are compared: `unknown` and `marked` both count as empty.
 * With `requireMarkingEmptyCells`, every empty answer cell must also be `marked`.
 * Throws when the board and solution sizes differ, since that is a programming error.
 */
export function isSolved(board: Board, solution: Solution, options: SolveOptions = {}): boolean {
  if (
    board.length !== solution.length ||
    board.some((row, r) => row.length !== solution[r]!.length)
  ) {
    throw new Error('board size does not match solution size')
  }
  return solution.every((row, r) =>
    row.every((shouldFill, c) => {
      const cell = board[r]![c]
      if (shouldFill) return cell === 'filled'
      return options.requireMarkingEmptyCells ? cell === 'marked' : cell !== 'filled'
    }),
  )
}
