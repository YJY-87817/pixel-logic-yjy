import type { PuzzleDefinition } from '@/types/game'
import { generateRandomPuzzle } from './puzzleGenerator'
import { hashSeed } from './random'

/** Endless mode sizes, repeated in this order. */
export const ENDLESS_SIZES = [5, 10, 15] as const
export const ENDLESS_PREFIX = 'endless-'

export function endlessSize(index: number): number {
  return ENDLESS_SIZES[index % ENDLESS_SIZES.length]!
}

/** Puzzle `index` (0-based) of the endless run started with `runSeed`. */
export function endlessPuzzle(runSeed: number, index: number): PuzzleDefinition {
  const size = endlessSize(index)
  const puzzle = generateRandomPuzzle({ size, seed: hashSeed(`endless:${runSeed}:${index}`) })
  return { ...puzzle, id: `${ENDLESS_PREFIX}${runSeed}-${index}`, title: '無盡模式' }
}

/** Time allowed per timed puzzle, in seconds, by board size. */
export const TIME_LIMITS: Readonly<Record<number, number>> = { 5: 120, 10: 360, 15: 900 }
export const TIMED_SIZES = [5, 10, 15] as const
