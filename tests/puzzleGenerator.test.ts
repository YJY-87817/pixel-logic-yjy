import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import { generateRandomPuzzle, RANDOM_SIZES } from '@/algorithms/puzzleGenerator'
import { validatePuzzleDefinition } from '@/algorithms/puzzleValidator'
import { solvePuzzle } from '@/algorithms/puzzleSolver'
import { createRng, hashSeed } from '@/algorithms/random'

describe('random numbers', () => {
  it('is deterministic for a seed and stays in [0, 1)', () => {
    const a = createRng(42)
    const b = createRng(42)
    const values = Array.from({ length: 100 }, () => a())
    expect(values).toEqual(Array.from({ length: 100 }, () => b()))
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true)
    expect(createRng(43)()).not.toBe(createRng(42)())
  })

  it('hashes text to a stable seed', () => {
    expect(hashSeed('2026-12-07')).toBe(hashSeed('2026-12-07'))
    expect(hashSeed('2026-12-07')).not.toBe(hashSeed('2026-12-08'))
  })
})

describe('generateRandomPuzzle', () => {
  it.each(RANDOM_SIZES.map((s) => [s]))('makes a valid, uniquely solvable %i×%i puzzle', (size) => {
    for (const seed of [1, 2, 3, 99, 123456789]) {
      const puzzle = generateRandomPuzzle({ size, seed })
      expect(validatePuzzleDefinition(puzzle)).toEqual([])
      expect(puzzle.width).toBe(size)
      expect(solvePuzzle(generateClues(puzzle.solution)).status).toBe('unique')
    }
  })

  it('returns the same puzzle for the same seed', () => {
    const a = generateRandomPuzzle({ size: 10, seed: 7 })
    const b = generateRandomPuzzle({ size: 10, seed: 7 })
    expect(a).toEqual(b)
    expect(generateRandomPuzzle({ size: 10, seed: 8 }).solution).not.toEqual(a.solution)
  })

  it('also handles large boards', () => {
    expect(generateRandomPuzzle({ size: 25, seed: 5 }).height).toBe(25)
  })

  it('rejects bad sizes and fails clearly when no puzzle is found', () => {
    expect(() => generateRandomPuzzle({ size: 0, seed: 1 })).toThrow()
    expect(() => generateRandomPuzzle({ size: 6, seed: 1, density: 1, maxAttempts: 3 })).toThrow(
      /no unique/,
    )
  })
})
