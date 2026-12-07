import { describe, expect, it } from 'vitest'
import { correctStateFor, findHintCell, isLineSatisfied } from '@/algorithms/hints'
import type { Board, CellState } from '@/types/game'

const cells = (s: string): CellState[] =>
  [...s].map((ch) => (ch === '#' ? 'filled' : ch === 'x' ? 'marked' : 'unknown'))
const board = (...rows: string[]): Board => rows.map(cells)
const solution = [
  [true, false, true],
  [false, true, false],
  [true, true, true],
]

describe('correctStateFor', () => {
  it('requires answer cells to be filled', () => {
    expect(correctStateFor('unknown', true)).toBe('filled')
    expect(correctStateFor('marked', true)).toBe('filled')
    expect(correctStateFor('filled', true)).toBeNull()
  })

  it('only corrects filled empty cells by default, revealing them as marked', () => {
    expect(correctStateFor('filled', false)).toBe('marked')
    expect(correctStateFor('unknown', false)).toBeNull()
    expect(correctStateFor('marked', false)).toBeNull()
  })

  it('requires marks on empty cells when the option is on', () => {
    const options = { requireMarkingEmptyCells: true }
    expect(correctStateFor('unknown', false, options)).toBe('marked')
    expect(correctStateFor('marked', false, options)).toBeNull()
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

  it('then anywhere on the board', () => {
    expect(findHintCell(board('#.#', '##.', '###'), solution, { row: 0, col: 1 })).toEqual({
      row: 1,
      col: 0,
      state: 'marked',
    })
  })

  it('returns null when nothing is wrong', () => {
    expect(findHintCell(board('#x#', '.#.', '###'), solution, { row: 0, col: 0 })).toBeNull()
  })

  it('finds unmarked empty cells with the mark-all rule', () => {
    expect(
      findHintCell(
        board('#x#', '.#.', '###'),
        solution,
        { row: 0, col: 0 },
        {
          requireMarkingEmptyCells: true,
        },
      ),
    ).toEqual({ row: 1, col: 0, state: 'marked' })
  })
})

describe('isLineSatisfied', () => {
  it('matches the filled runs against the clue', () => {
    expect(isLineSatisfied(cells('#.##.'), [1, 2])).toBe(true)
    expect(isLineSatisfied(cells('#x##x'), [1, 2])).toBe(true)
    expect(isLineSatisfied(cells('###..'), [1, 2])).toBe(false)
    expect(isLineSatisfied(cells('#.#..'), [1, 2])).toBe(false)
  })

  it('treats a line with nothing filled as matching [0]', () => {
    expect(isLineSatisfied(cells('.x..'), [0])).toBe(true)
    expect(isLineSatisfied(cells('.#..'), [0])).toBe(false)
  })
})
