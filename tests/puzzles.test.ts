import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import { solvePuzzle } from '@/algorithms/puzzleSolver'
import { isSolved } from '@/algorithms/puzzleValidator'
import { loadPuzzles, parsePuzzleSource } from '@/data/puzzleLoader'
import { getPuzzleById, PUZZLE_SOURCES, puzzles } from '@/data/puzzles'
import type { CellState, PuzzleSource } from '@/types/game'

describe('parsePuzzleSource', () => {
  it('converts # and . into a boolean matrix with sizes', () => {
    const p = parsePuzzleSource({
      id: 'a',
      title: 'A',
      rows: ['#.', '.#', '##'],
    })
    expect(p.width).toBe(2)
    expect(p.height).toBe(3)
    expect(p.solution).toEqual([
      [true, false],
      [false, true],
      [true, true],
    ])
  })

  it('rejects unknown characters', () => {
    expect(() => parsePuzzleSource({ id: 'a', title: 'A', rows: ['#x'] })).toThrow(
      /invalid character/,
    )
  })
})

describe('loadPuzzles', () => {
  const ok: PuzzleSource = { id: 'a', title: 'A', rows: ['#.', '.#'] }

  it('rejects ragged rows', () => {
    expect(() => loadPuzzles([{ ...ok, rows: ['#.', '#'] }])).toThrow(/row 1/)
  })

  it('rejects duplicate ids', () => {
    expect(() => loadPuzzles([ok, ok])).toThrow(/duplicate/)
  })
})

describe('built-in puzzles', () => {
  it('has 125 puzzles covering 5x5 through 25x25', () => {
    expect(puzzles.length).toBe(125)
    const sizes = new Set(puzzles.map((p) => `${p.width}x${p.height}`))
    for (const size of ['5x5', '10x10', '15x15', '20x20', '25x25']) expect(sizes).toContain(size)
  })

  it.each(PUZZLE_SOURCES.map((s) => [s.id]))('%s has clues consistent with its solution', (id) => {
    const p = getPuzzleById(id)!
    const clues = generateClues(p.solution)
    expect(clues.rows).toHaveLength(p.height)
    expect(clues.columns).toHaveLength(p.width)
    const filled = p.solution.flat().filter(Boolean).length
    const sum = (lines: number[][]) => lines.flat().reduce((a, b) => a + b, 0)
    expect(sum(clues.rows)).toBe(filled)
    expect(sum(clues.columns)).toBe(filled)
    expect(filled).toBeGreaterThan(0)
  })

  it('accepts its own solution as solved', () => {
    for (const p of puzzles) {
      const board = p.solution.map((row) => row.map((v): CellState => (v ? 'filled' : 'unknown')))
      expect(isSolved(board, p.solution)).toBe(true)
    }
  })

  it('keeps levels ordered by board size', () => {
    const areas = puzzles.map((p) => p.width * p.height)
    expect(areas).toEqual([...areas].sort((a, b) => a - b))
  })

  it('every puzzle has exactly one solution, equal to the stored answer', () => {
    const bad: string[] = []
    for (const puzzle of puzzles) {
      const result = solvePuzzle(generateClues(puzzle.solution))
      if (result.status !== 'unique') bad.push(`${puzzle.id}: ${result.status}`)
      else if (JSON.stringify(result.solutions[0]) !== JSON.stringify(puzzle.solution)) {
        bad.push(`${puzzle.id}: different solution`)
      }
    }
    expect(bad).toEqual([])
  }, 120_000)

  it('returns undefined for an unknown id', () => {
    expect(getPuzzleById('nope')).toBeUndefined()
  })
})
