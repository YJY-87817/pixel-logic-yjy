import { describe, expect, it } from 'vitest'
import { correctStateFor, findHintCell, isLineSatisfied } from '@/algorithms/hints'
import type { Board, CellState } from '@/types/game'

const cells = (s: string): CellState[] => [...s].map((ch) => (ch === '#' ? 'filled' : 'unknown'))
const board = (...rows: string[]): Board => rows.map(cells)
const solution = [
  [true, false, true],
  [false, true, false],
  [true, true, true],
]

describe('correctStateFor', () => {
  it('fills answer cells and empties wrongly filled cells', () => {
    expect(correctStateFor('unknown', true)).toBe('filled')
    expect(correctStateFor('filled', true)).toBeNull()
    expect(correctStateFor('filled', false)).toBe('unknown')
    expect(correctStateFor('unknown', false)).toBeNull()
  })
})

describe('findHintCell', () => {
  it('looks in the cursor row first', () => {
    expect(findHintCell(board('...', '...', '...'), solution, { row: 2, col: 0 })).toEqual({
      row: 2,
      col: 0,
      state: 'filled',
    })
  })

  it('then in the cursor column', () => {
    expect(findHintCell(board('...', '.#.', '###'), solution, { row: 1, col: 2 })).toEqual({
      row: 0,
      col: 2,
      state: 'filled',
    })
  })

  it('then anywhere on the board, including wrongly filled cells', () => {
    expect(findHintCell(board('#.#', '##.', '###'), solution, { row: 0, col: 1 })).toEqual({
      row: 1,
      col: 0,
      state: 'unknown',
    })
  })

  it('returns null when nothing is wrong', () => {
    expect(findHintCell(board('#.#', '.#.', '###'), solution, { row: 0, col: 0 })).toBeNull()
  })
})

describe('isLineSatisfied', () => {
  it('matches the filled runs against the clue', () => {
    expect(isLineSatisfied(cells('#.##.'), [1, 2])).toBe(true)
    expect(isLineSatisfied(cells('###..'), [1, 2])).toBe(false)
    expect(isLineSatisfied(cells('#.#..'), [1, 2])).toBe(false)
  })

  it('treats a line with nothing filled as matching [0]', () => {
    expect(isLineSatisfied(cells('....'), [0])).toBe(true)
    expect(isLineSatisfied(cells('.#..'), [0])).toBe(false)
  })
})
