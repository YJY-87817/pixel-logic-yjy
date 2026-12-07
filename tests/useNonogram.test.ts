import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNonogram } from '@/composables/useNonogram'
import { parsePuzzleSource } from '@/data/puzzleLoader'

const puzzle = parsePuzzleSource({
  id: 't',
  title: 'T',
  difficulty: 'easy',
  rows: ['#.', '.#'],
})

describe('useNonogram', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts with an empty board, fill mode and clues', () => {
    const game = useNonogram(puzzle)
    expect(game.board.value.flat()).toEqual(['unknown', 'unknown', 'unknown', 'unknown'])
    expect(game.mode.value).toBe('fill')
    expect(game.clues).toEqual({ rows: [[1], [1]], columns: [[1], [1]] })
  })

  it('applies actions and completes exactly once', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    game.applyAction(0, 1, 'mark')
    expect(game.completed.value).toBe(false)
    game.applyAction(1, 1, 'fill')
    expect(game.completed.value).toBe(true)

    // The board is locked after completion.
    game.applyAction(1, 1, 'fill')
    expect(game.board.value[1]![1]).toBe('filled')
    expect(game.completed.value).toBe(true)
  })

  it('does not modify the puzzle solution', () => {
    const before = JSON.stringify(puzzle.solution)
    const game = useNonogram(puzzle)
    game.applyAction(0, 1, 'fill')
    game.reset()
    expect(JSON.stringify(puzzle.solution)).toBe(before)
  })

  it('ignores out-of-bounds actions', () => {
    const game = useNonogram(puzzle)
    game.applyAction(-1, 0, 'fill')
    game.applyAction(0, 2, 'fill')
    game.applyAction(2, 0, 'fill')
    expect(game.filledCount.value).toBe(0)
  })

  it('starts the timer on the first action and stops it on completion', () => {
    const game = useNonogram(puzzle)
    vi.advanceTimersByTime(5000)
    expect(game.elapsedSeconds.value).toBe(0)
    game.applyAction(0, 0, 'fill')
    vi.advanceTimersByTime(3000)
    game.applyAction(1, 1, 'fill')
    vi.advanceTimersByTime(3000)
    expect(game.elapsedSeconds.value).toBe(3)
  })

  it('switching mode does not change the board', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    const before = JSON.stringify(game.board.value)
    game.toggleMode()
    expect(game.mode.value).toBe('mark')
    game.setMode('fill')
    expect(JSON.stringify(game.board.value)).toBe(before)
  })

  it('moves the cursor within bounds and applies at the cursor', () => {
    const game = useNonogram(puzzle)
    game.moveCursor(-1, -1)
    expect(game.cursor.value).toEqual({ row: 0, col: 0 })
    game.moveCursor(5, 5)
    expect(game.cursor.value).toEqual({ row: 1, col: 1 })
    game.applyAtCursor('mark')
    expect(game.board.value[1]![1]).toBe('marked')
    game.setCursor(9, 9)
    expect(game.cursor.value).toEqual({ row: 1, col: 1 })
  })

  it('reset clears the board, completion and timer', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    game.applyAction(1, 1, 'fill')
    expect(game.completed.value).toBe(true)
    game.reset()
    expect(game.completed.value).toBe(false)
    expect(game.filledCount.value).toBe(0)
    expect(game.elapsedSeconds.value).toBe(0)
    game.applyAction(0, 0, 'fill')
    expect(game.board.value[0]![0]).toBe('filled')
  })

  it('honours requireMarkingEmptyCells', () => {
    const game = useNonogram(puzzle, { requireMarkingEmptyCells: true })
    game.applyAction(0, 0, 'fill')
    game.applyAction(1, 1, 'fill')
    expect(game.completed.value).toBe(false)
    game.applyAction(0, 1, 'mark')
    game.applyAction(1, 0, 'mark')
    expect(game.completed.value).toBe(true)
  })
})
