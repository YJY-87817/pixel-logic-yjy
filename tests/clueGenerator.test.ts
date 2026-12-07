import { describe, expect, it } from 'vitest'
import { generateClues, generateLineClues } from '@/algorithms/clueGenerator'

const line = (s: string) => [...s].map((ch) => ch === '1')

describe('generateLineClues', () => {
  it('returns [0] for an all-empty line', () => {
    expect(generateLineClues(line('00000'))).toEqual([0])
  })

  it('returns [width] for an all-filled line', () => {
    expect(generateLineClues(line('1111111'))).toEqual([7])
  })

  it('returns [1] for a single filled cell', () => {
    expect(generateLineClues(line('00100'))).toEqual([1])
    expect(generateLineClues(line('1'))).toEqual([1])
  })

  it('splits multiple runs', () => {
    expect(generateLineClues(line('1011100110'))).toEqual([1, 3, 2])
  })

  it('handles runs touching the first and last cell', () => {
    expect(generateLineClues(line('11001'))).toEqual([2, 1])
    expect(generateLineClues(line('10011'))).toEqual([1, 2])
  })

  it('returns [0] for an empty line', () => {
    expect(generateLineClues([])).toEqual([0])
  })
})

describe('generateClues', () => {
  it('generates row and column clues', () => {
    const solution = [line('110'), line('011'), line('000')]
    expect(generateClues(solution)).toEqual({
      rows: [[2], [2], [0]],
      columns: [[1], [2], [1]],
    })
  })

  it('handles non-square matrices', () => {
    const solution = [line('1010'), line('1111')]
    expect(generateClues(solution)).toEqual({
      rows: [[1, 1], [4]],
      columns: [[2], [1], [2], [1]],
    })
  })

  it('returns empty clue lists for an empty matrix', () => {
    expect(generateClues([])).toEqual({ rows: [], columns: [] })
  })
})
