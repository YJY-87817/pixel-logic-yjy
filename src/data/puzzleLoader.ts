import { findDuplicateIds, validatePuzzleDefinition } from '@/algorithms/puzzleValidator'
import type { PuzzleDefinition, PuzzleSource } from '@/types/game'

export const FILLED_CHAR = '#'
export const EMPTY_CHAR = '.'

/** Convert the `#`/`.` authoring format into a puzzle definition. Throws on unknown characters. */
export function parsePuzzleSource(source: PuzzleSource): PuzzleDefinition {
  const solution = source.rows.map((row, r) =>
    [...row].map((ch, c) => {
      if (ch === FILLED_CHAR) return true
      if (ch === EMPTY_CHAR) return false
      throw new Error(`puzzle "${source.id}": invalid character "${ch}" at row ${r}, column ${c}`)
    }),
  )
  return {
    id: source.id,
    title: source.title,
    difficulty: source.difficulty,
    width: solution[0]?.length ?? 0,
    height: solution.length,
    solution,
  }
}

/** Parse and validate a puzzle set. Throws with every problem found, so bad data fails fast. */
export function loadPuzzles(sources: readonly PuzzleSource[]): PuzzleDefinition[] {
  const puzzles = sources.map(parsePuzzleSource)
  const errors = puzzles.flatMap((p) =>
    validatePuzzleDefinition(p).map((e) => `puzzle "${p.id}": ${e}`),
  )
  errors.push(...findDuplicateIds(puzzles).map((id) => `duplicate puzzle id "${id}"`))
  if (errors.length > 0) throw new Error(`Invalid puzzle data:\n${errors.join('\n')}`)
  return puzzles
}
