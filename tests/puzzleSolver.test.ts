import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import {
  EMPTY,
  FILLED,
  propagate,
  solveLine,
  solvePuzzle,
  UNKNOWN,
  type SolverCell,
} from '@/algorithms/puzzleSolver'
import { PUZZLE_SOURCES } from '@/data/puzzles'
import { parsePuzzleSource } from '@/data/puzzleLoader'

const line = (s: string): SolverCell[] =>
  [...s].map((ch) => (ch === '#' ? FILLED : ch === 'x' ? EMPTY : UNKNOWN))
const show = (cells: SolverCell[] | null) =>
  cells && cells.map((c) => (c === FILLED ? '#' : c === EMPTY ? 'x' : '.')).join('')
const grid = (...rows: string[]) => rows.map((r) => [...r].map((ch) => ch === '#'))

describe('solveLine', () => {
  it('finds overlaps of a long run', () => {
    expect(show(solveLine(line('.....'), [4]))).toBe('.###.')
    expect(show(solveLine(line('.....'), [5]))).toBe('#####')
  })

  it('solves a fully determined line', () => {
    expect(show(solveLine(line('.....'), [2, 2]))).toBe('##x##')
    expect(show(solveLine(line('......'), [1, 1, 2]))).toBe('#x#x##')
    expect(show(solveLine(line('.......'), [1, 1, 2]))).toBe('.....#.')
  })

  it('treats [0] as an empty line', () => {
    expect(show(solveLine(line('....'), [0]))).toBe('xxxx')
  })

  it('uses known cells', () => {
    expect(show(solveLine(line('#....'), [2]))).toBe('##xxx')
    expect(show(solveLine(line('..x..'), [2]))).toBe('..x..')
    expect(show(solveLine(line('.x...'), [2]))).toBe('xx.#.')
  })

  it('reports contradictions', () => {
    expect(solveLine(line('#.#'), [1])).toBeNull()
    expect(solveLine(line('...'), [4])).toBeNull()
    expect(solveLine(line('x#x'), [0])).toBeNull()
  })
})

describe('propagate', () => {
  it('solves a line-solvable puzzle completely', () => {
    const clues = generateClues(grid('##.', '.##', '#..'))
    const g: SolverCell[][] = Array.from({ length: 3 }, () => [UNKNOWN, UNKNOWN, UNKNOWN])
    expect(propagate(g, clues)).toBe(true)
    expect(g.map(show)).toEqual(['##x', 'x##', '#xx'])
  })
})

describe('solvePuzzle', () => {
  it('finds a unique solution', () => {
    const solution = grid('#.#', '###', '.#.')
    const result = solvePuzzle(generateClues(solution))
    expect(result.status).toBe('unique')
    expect(result.solutions).toEqual([solution])
  })

  it('detects multiple solutions', () => {
    const result = solvePuzzle(generateClues(grid('#.', '.#')))
    expect(result.status).toBe('multiple')
    expect(result.solutions).toHaveLength(2)
  })

  it('detects puzzles without a solution', () => {
    expect(solvePuzzle({ rows: [[2], [0]], columns: [[0], [0]] }).status).toBe('none')
  })

  it('gives up after the node limit', () => {
    // Eight rows and columns of [1]: every permutation is a solution; one node is not enough.
    const clues = { rows: Array(8).fill([1]), columns: Array(8).fill([1]) }
    expect(solvePuzzle(clues, { maxNodes: 1 }).status).toBe('aborted')
  })

  it('confirms every built-in puzzle has exactly one solution', () => {
    for (const source of PUZZLE_SOURCES) {
      const p = parsePuzzleSource(source)
      const result = solvePuzzle(generateClues(p.solution))
      expect(result.status, p.id).toBe('unique')
      expect(result.solutions[0], p.id).toEqual(p.solution)
    }
  })
})
