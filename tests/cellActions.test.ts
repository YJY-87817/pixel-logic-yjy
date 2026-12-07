import { describe, expect, it } from 'vitest'
import {
  applyCellAction,
  createEmptyBoard,
  createStroke,
  paintCell,
} from '@/algorithms/cellActions'

describe('applyCellAction', () => {
  it('fills and unfills in fill mode', () => {
    expect(applyCellAction('unknown', 'fill')).toBe('filled')
    expect(applyCellAction('filled', 'fill')).toBe('unknown')
  })

  it('marks and unmarks in mark mode', () => {
    expect(applyCellAction('unknown', 'mark')).toBe('marked')
    expect(applyCellAction('marked', 'mark')).toBe('unknown')
  })

  it('switches directly between filled and marked', () => {
    expect(applyCellAction('filled', 'mark')).toBe('marked')
    expect(applyCellAction('marked', 'fill')).toBe('filled')
  })
})

describe('createEmptyBoard', () => {
  it('creates a height x width board of unknown cells', () => {
    const board = createEmptyBoard(3, 2)
    expect(board).toEqual([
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

describe('strokes', () => {
  it('takes its effect from the starting cell', () => {
    expect(createStroke('unknown', 'fill')).toEqual({ from: 'unknown', to: 'filled' })
    expect(createStroke('filled', 'fill')).toEqual({ from: 'filled', to: 'unknown' })
    expect(createStroke('filled', 'mark')).toEqual({ from: 'filled', to: 'marked' })
  })

  it('only changes cells in the starting state', () => {
    const fill = createStroke('unknown', 'fill')
    expect(paintCell('unknown', fill)).toBe('filled')
    expect(paintCell('marked', fill)).toBe('marked')
    expect(paintCell('filled', fill)).toBe('filled')

    const erase = createStroke('filled', 'fill')
    expect(paintCell('filled', erase)).toBe('unknown')
    expect(paintCell('marked', erase)).toBe('marked')
  })
})
