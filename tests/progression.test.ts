import { describe, expect, it } from 'vitest'
import {
  findNextPuzzle,
  findStartPuzzle,
  getPuzzleStatus,
  isDifficultyUnlocked,
  isUnlocked,
} from '@/algorithms/progression'
import { parsePuzzleSource } from '@/data/puzzleLoader'
import type { Difficulty } from '@/types/game'

const make = (id: string, difficulty: Difficulty) =>
  parsePuzzleSource({ id, title: id, difficulty, rows: ['#'] })
const puzzles = [
  make('e1', 'easy'),
  make('e2', 'easy'),
  make('n1', 'normal'),
  make('n2', 'normal'),
  make('h1', 'hard'),
]
const done = { bestSeconds: 10, completedAt: '2026-01-01T00:00:00Z' }
const saved = { cells: ['.'], elapsedSeconds: 3, updatedAt: '2026-01-01T00:00:00Z' }

describe('unlocking', () => {
  it('opens easy puzzles from the start and locks the rest', () => {
    expect(isDifficultyUnlocked('easy', puzzles, {})).toBe(true)
    expect(isDifficultyUnlocked('normal', puzzles, {})).toBe(false)
    expect(isDifficultyUnlocked('hard', puzzles, {})).toBe(false)
  })

  it('unlocks normal after any easy puzzle, and hard after any normal puzzle', () => {
    expect(isUnlocked(puzzles[2]!, puzzles, { e2: done })).toBe(true)
    expect(isUnlocked(puzzles[4]!, puzzles, { e2: done })).toBe(false)
    expect(isUnlocked(puzzles[4]!, puzzles, { e2: done, n1: done })).toBe(true)
  })

  it('does not skip a group', () => {
    expect(isUnlocked(puzzles[4]!, puzzles, { n1: done })).toBe(true)
    expect(isUnlocked(puzzles[2]!, puzzles, { h1: done })).toBe(false)
  })
})

describe('getPuzzleStatus', () => {
  it('reports new, in progress, completed and locked', () => {
    expect(getPuzzleStatus(puzzles[0]!, puzzles, {}, {})).toBe('new')
    expect(getPuzzleStatus(puzzles[0]!, puzzles, {}, { e1: saved })).toBe('inProgress')
    expect(getPuzzleStatus(puzzles[0]!, puzzles, { e1: done }, { e1: saved })).toBe('completed')
    expect(getPuzzleStatus(puzzles[2]!, puzzles, {}, { n1: saved })).toBe('locked')
  })

  it('never shows a completed puzzle as locked', () => {
    expect(getPuzzleStatus(puzzles[4]!, puzzles, { h1: done }, {})).toBe('completed')
  })
})

describe('findStartPuzzle', () => {
  it('returns the first unlocked unfinished puzzle', () => {
    expect(findStartPuzzle(puzzles, {})?.id).toBe('e1')
    expect(findStartPuzzle(puzzles, { e1: done })?.id).toBe('e2')
    expect(findStartPuzzle(puzzles, { e1: done, e2: done })?.id).toBe('n1')
  })

  it('falls back to the first puzzle when everything is done', () => {
    const all = Object.fromEntries(puzzles.map((p) => [p.id, done]))
    expect(findStartPuzzle(puzzles, all)?.id).toBe('e1')
  })
})

describe('findNextPuzzle', () => {
  it('returns the next unlocked puzzle', () => {
    expect(findNextPuzzle('e1', puzzles, { e1: done })?.id).toBe('e2')
    expect(findNextPuzzle('e2', puzzles, { e2: done })?.id).toBe('n1')
  })

  it('skips locked puzzles and returns undefined at the end', () => {
    expect(findNextPuzzle('n2', puzzles, { e1: done })).toBeUndefined()
    expect(findNextPuzzle('h1', puzzles, {})).toBeUndefined()
    expect(findNextPuzzle('missing', puzzles, {})).toBeUndefined()
  })
})
