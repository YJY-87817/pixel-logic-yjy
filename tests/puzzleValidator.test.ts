import { describe, expect, it } from 'vitest'
import { findDuplicateIds, isSolved, validatePuzzleDefinition } from '@/algorithms/puzzleValidator'
import type { Board, CellState } from '@/types/game'

const solution = [
  [true, false],
  [false, true],
]
const board = (...rows: string[]): Board =>
  rows.map((r) =>
    [...r].map((ch): CellState => (ch === '#' ? 'filled' : ch === 'x' ? 'marked' : 'unknown')),
  )

describe('isSolved', () => {
  it('succeeds when filled cells match the solution exactly', () => {
    expect(isSolved(board('#.', '.#'), solution)).toBe(true)
  })

  it('fails when an answer cell is missing', () => {
    expect(isSolved(board('#.', '..'), solution)).toBe(false)
  })

  it('fails when an empty cell is filled', () => {
    expect(isSolved(board('##', '.#'), solution)).toBe(false)
  })

  it('treats marked cells as empty, not filled', () => {
    expect(isSolved(board('#x', 'x#'), solution)).toBe(true)
    expect(isSolved(board('x.', '.#'), solution)).toBe(false)
  })

  it('requires empty cells to be marked when the option is on', () => {
    const options = { requireMarkingEmptyCells: true }
    expect(isSolved(board('#.', 'x#'), solution, options)).toBe(false)
    expect(isSolved(board('#x', 'x#'), solution, options)).toBe(true)
  })

  it('throws when board and solution sizes differ', () => {
    expect(() => isSolved(board('#.'), solution)).toThrow()
    expect(() => isSolved(board('#..', '.#.'), solution)).toThrow()
  })
})

describe('validatePuzzleDefinition', () => {
  const valid = {
    id: 'p1',
    title: 'Test',
    difficulty: 'easy',
    width: 2,
    height: 2,
    solution,
  }

  it('accepts a well-formed puzzle', () => {
    expect(validatePuzzleDefinition(valid)).toEqual([])
  })

  it('rejects a wrong height', () => {
    expect(validatePuzzleDefinition({ ...valid, height: 3 })).not.toEqual([])
  })

  it('rejects a wrong width', () => {
    expect(validatePuzzleDefinition({ ...valid, solution: [[true], [false]] })).not.toEqual([])
  })

  it('rejects non-boolean cells', () => {
    expect(
      validatePuzzleDefinition({
        ...valid,
        solution: [
          [1, 0],
          [0, 1],
        ],
      }),
    ).not.toEqual([])
  })

  it('rejects blank ids and non-positive sizes', () => {
    expect(validatePuzzleDefinition({ ...valid, id: ' ' })).not.toEqual([])
    expect(validatePuzzleDefinition({ ...valid, width: 0 })).not.toEqual([])
    expect(validatePuzzleDefinition({ ...valid, height: 1.5 })).not.toEqual([])
  })

  it('rejects non-object input', () => {
    expect(validatePuzzleDefinition(null)).not.toEqual([])
    expect(validatePuzzleDefinition({ ...valid, solution: 'x' })).not.toEqual([])
  })
})

describe('findDuplicateIds', () => {
  it('detects duplicated ids', () => {
    expect(findDuplicateIds([{ id: 'a' }, { id: 'b' }, { id: 'a' }, { id: 'a' }])).toEqual(['a'])
  })

  it('returns an empty list when ids are unique', () => {
    expect(findDuplicateIds([{ id: 'a' }, { id: 'b' }])).toEqual([])
  })
})
