import { describe, expect, it } from 'vitest'
import { decodeBoard, encodeBoard, isEmptyBoard } from '@/algorithms/boardCodec'
import type { Board } from '@/types/game'

const board: Board = [
  ['filled', 'marked', 'unknown'],
  ['unknown', 'unknown', 'filled'],
]

describe('board codec', () => {
  it('round-trips a board', () => {
    expect(encodeBoard(board)).toEqual(['#x.', '..#'])
    expect(decodeBoard(encodeBoard(board), 3, 2)).toEqual(board)
  })

  it('rejects the wrong size', () => {
    expect(decodeBoard(['#x.'], 3, 2)).toBeNull()
    expect(decodeBoard(['#x', '..'], 3, 2)).toBeNull()
  })

  it('rejects unknown characters', () => {
    expect(decodeBoard(['#x?', '...'], 3, 2)).toBeNull()
  })

  it('detects an empty board', () => {
    expect(isEmptyBoard([['unknown', 'unknown']])).toBe(true)
    expect(isEmptyBoard(board)).toBe(false)
  })
})
