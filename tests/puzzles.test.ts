import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import { solvePuzzle } from '@/algorithms/puzzleSolver'
import { isSolved } from '@/algorithms/puzzleValidator'
import { loadPuzzles, parsePuzzleSource } from '@/data/puzzleLoader'
import { ETCHER_PUZZLE_SOURCES, getPuzzleById, PUZZLE_SOURCES, puzzles } from '@/data/puzzles'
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
    expect(() =>
      parsePuzzleSource({ id: 'a', title: 'A', difficulty: 'easy', rows: ['#x'] }),
    ).toThrow(/invalid character/)
  })
})

describe('loadPuzzles', () => {
  const ok: PuzzleSource = { id: 'a', title: 'A', difficulty: 'easy', rows: ['#.', '.#'] }

  it('rejects ragged rows', () => {
    expect(() => loadPuzzles([{ ...ok, rows: ['#.', '#'] }])).toThrow(/row 1/)
  })

  it('rejects duplicate ids', () => {
    expect(() => loadPuzzles([ok, ok])).toThrow(/duplicate/)
  })
})

describe('built-in puzzles', () => {
  it('has at least 5 puzzles covering 5x5, 10x10 and 15x15', () => {
    expect(puzzles.length).toBe(9033)
    const sizes = new Set(puzzles.map((p) => `${p.width}x${p.height}`))
    for (const size of ['5x5', '10x10', '15x15']) expect(sizes).toContain(size)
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

  it('imports the Etcher dataset by board size without difficulty metadata', () => {
    expect(ETCHER_PUZZLE_SOURCES).toHaveLength(9000)
    const counts = new Map<number, number>()
    for (const puzzle of ETCHER_PUZZLE_SOURCES) {
      counts.set(puzzle.rows.length, (counts.get(puzzle.rows.length) ?? 0) + 1)
      expect('difficulty' in puzzle).toBe(false)
    }
    expect([...counts.entries()].sort((a, b) => a[0] - b[0])).toEqual([[5, 2000], [10, 2000], [15, 2000], [20, 2000], [25, 1000]])
  })

  it.each([5, 10, 15, 20, 25])('has a unique imported sample for size %i', (size) => {
    const puzzle = puzzles.find((item) => item.id.startsWith('etcher-' + size + 'x' + size + '-'))!
    const result = solvePuzzle(generateClues(puzzle.solution))
    expect(result.status).toBe('unique')
    expect(result.solutions[0]).toEqual(puzzle.solution)
  })

  it('returns undefined for an unknown id', () => {
    expect(getPuzzleById('nope')).toBeUndefined()
  })
})
