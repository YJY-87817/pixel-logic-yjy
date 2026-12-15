import { describe, expect, it } from 'vitest'
import { findNextPuzzle, findStartPuzzle, getPuzzleStatus } from '@/algorithms/progression'
import { parsePuzzleSource } from '@/data/puzzleLoader'

const make = (id: string) => parsePuzzleSource({ id, title: id, rows: ['#'] })
const puzzles = [make('p1'), make('p2'), make('p3')]
const done = { bestSeconds: 10, completedAt: '2026-01-01T00:00:00Z' }
const saved = { cells: ['.'], elapsedSeconds: 3, updatedAt: '2026-01-01T00:00:00Z' }

describe('getPuzzleStatus', () => {
  it('makes every puzzle available from the start', () => {
    expect(getPuzzleStatus(puzzles[0]!, puzzles, {}, {})).toBe('new')
    expect(getPuzzleStatus(puzzles[2]!, puzzles, {}, { p3: saved })).toBe('inProgress')
    expect(getPuzzleStatus(puzzles[2]!, puzzles, { p3: done }, { p3: saved })).toBe('completed')
  })
})

describe('findStartPuzzle', () => {
  it('returns the first unfinished puzzle in the ordered list', () => {
    expect(findStartPuzzle(puzzles, {})?.id).toBe('p1')
    expect(findStartPuzzle(puzzles, { p1: done })?.id).toBe('p2')
    expect(findStartPuzzle(puzzles, { p1: done, p2: done })?.id).toBe('p3')
  })
  it('falls back to the first puzzle when everything is done', () => {
    const all = Object.fromEntries(puzzles.map((p) => [p.id, done]))
    expect(findStartPuzzle(puzzles, all)?.id).toBe('p1')
  })
})

describe('findNextPuzzle', () => {
  it('returns the next puzzle in board-size order', () => {
    expect(findNextPuzzle('p1', puzzles, { p1: done })?.id).toBe('p2')
    expect(findNextPuzzle('p2', puzzles, { p2: done })?.id).toBe('p3')
  })
  it('returns undefined at the end or for an unknown id', () => {
    expect(findNextPuzzle('p3', puzzles, {})).toBeUndefined()
    expect(findNextPuzzle('missing', puzzles, {})).toBeUndefined()
  })
})
