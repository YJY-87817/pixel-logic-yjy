import type { Difficulty, PuzzleDefinition } from '@/types/game'
import { generateClues } from './clueGenerator'
import { solvePuzzle } from './puzzleSolver'
import { createRng } from './random'

export const RANDOM_SIZES = [5, 10, 15] as const
export type RandomSize = (typeof RANDOM_SIZES)[number]

export interface GenerateOptions {
  size: number
  seed: number
  /** Share of filled cells; around 0.6 gives puzzles that are usually uniquely solvable. */
  density?: number
  /** Candidates to try before giving up. */
  maxAttempts?: number
}

const DIFFICULTY_BY_SIZE: Readonly<Record<number, Difficulty>> = { 5: 'easy', 10: 'normal' }

/**
 * A random square puzzle with exactly one solution. The same size and seed always give the
 * same puzzle, so a puzzle can be shared or restored from its seed alone.
 * Throws if no unique puzzle is found within `maxAttempts` (practically never for 5–25).
 */
export function generateRandomPuzzle(options: GenerateOptions): PuzzleDefinition {
  const { size, seed, density = 0.6, maxAttempts = 200 } = options
  if (!Number.isInteger(size) || size < 2) throw new Error(`invalid size ${size}`)
  const rng = createRng(seed)

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => rng() < density),
    )
    if (isTrivial(solution)) continue
    if (solvePuzzle(generateClues(solution)).status !== 'unique') continue
    return {
      id: `random-${size}-${seed}`,
      title: '隨機圖案',
      width: size,
      height: size,
      solution,
      difficulty: DIFFICULTY_BY_SIZE[size] ?? 'hard',
    }
  }
  throw new Error(`no unique ${size}×${size} puzzle found for seed ${seed}`)
}

/** All filled or all empty: not a real puzzle. */
function isTrivial(solution: boolean[][]): boolean {
  const cells = solution.flat()
  const filled = cells.filter(Boolean).length
  return filled === 0 || filled === cells.length
}
