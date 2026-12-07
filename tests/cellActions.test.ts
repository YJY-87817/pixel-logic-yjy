import { describe, expect, it } from 'vitest'
import {
  applyCellAction,
  createEmptyBoard,
  createStroke,
  paintCell,
} from '@/algorithms/cellActions'

describe('applyCellAction', () => {
  it('fill always fills and clear always empties', () => {
    expect(applyCellAction('fill')).toBe('filled')
    expect(applyCellAction('clear')).toBe('unknown')
  })
})

describe('strokes', () => {
  it('paint every cell with the tool state, never toggling', () => {
    const fill = createStroke('fill')
    expect(paintCell('unknown', fill)).toBe('filled')
    expect(paintCell('filled', fill)).toBe('filled')
    const clear = createStroke('clear')
    expect(paintCell('filled', clear)).toBe('unknown')
    expect(paintCell('unknown', clear)).toBe('unknown')
  })
})

describe('createEmptyBoard', () => {
  it('creates a height x width board of empty cells', () => {
    expect(createEmptyBoard(3, 2)).toEqual([
      ['unknown', 'unknown', 'unknown'],
      ['unknown', 'unknown', 'unknown'],
    ])
  })

  it('does not share row arrays', () => {
    const board = createEmptyBoard(2, 2)
    board[0]![0] = 'filled'
    expect(board[1]![0]).toBe('unknown')
  })
})
