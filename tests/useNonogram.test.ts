import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNonogram } from '@/composables/useNonogram'
import { parsePuzzleSource } from '@/data/puzzleLoader'
import type { Board } from '@/types/game'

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
    game.applyAction(0, 1, 'clear')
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

  it('can start the timer right away', () => {
    const game = useNonogram(puzzle, { autoStart: true })
    vi.advanceTimersByTime(2000)
    expect(game.elapsedSeconds.value).toBe(2)
  })

  it('lock stops input and the timer without completing', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    game.lock()
    expect(game.locked.value).toBe(true)
    expect(game.finished.value).toBe(true)
    expect(game.completed.value).toBe(false)
    game.applyAction(1, 1, 'fill')
    expect(game.board.value[1]![1]).toBe('unknown')
    expect(game.hint()).toBeNull()
    expect(game.canUndo.value).toBe(false)
    game.reset()
    expect(game.locked.value).toBe(false)
  })

  it('switching mode does not change the board', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    const before = JSON.stringify(game.board.value)
    game.toggleMode()
    expect(game.mode.value).toBe('clear')
    game.setMode('fill')
    expect(JSON.stringify(game.board.value)).toBe(before)
  })

  it('moves the cursor within bounds and applies at the cursor', () => {
    const game = useNonogram(puzzle)
    game.moveCursor(-1, -1)
    expect(game.cursor.value).toEqual({ row: 0, col: 0 })
    game.moveCursor(5, 5)
    expect(game.cursor.value).toEqual({ row: 1, col: 1 })
    game.applyAtCursor('fill')
    game.applyAtCursor('fill')
    expect(game.board.value[1]![1]).toBe('filled')
    game.applyAtCursor('clear')
    expect(game.board.value[1]![1]).toBe('unknown')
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

  it('never toggles: filling a filled cell keeps it filled', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    game.applyAction(0, 0, 'fill')
    expect(game.board.value[0]![0]).toBe('filled')
    game.applyAction(0, 1, 'clear')
    expect(game.board.value[0]![1]).toBe('unknown')
    expect(game.canUndo.value).toBe(true)
  })

  describe('drag strokes', () => {
    const wide = parsePuzzleSource({
      id: 'w',
      title: 'W',
      difficulty: 'easy',
      rows: ['#####', '.....', '.....'],
    })
    const row = (game: ReturnType<typeof useNonogram>, r: number) =>
      game.board.value[r]!.map((c) => (c === 'filled' ? '#' : '.')).join('')

    it('paints every cell passed, including cells skipped by a fast move', () => {
      const game = useNonogram(wide)
      game.startStroke(1, 0, 'fill')
      game.continueStroke(1, 3)
      game.endStroke()
      expect(row(game, 1)).toBe('####.')
      expect(game.cursor.value).toEqual({ row: 1, col: 3 })
    })

    it('locks to the first direction moved', () => {
      const game = useNonogram(wide)
      game.startStroke(1, 1, 'fill')
      game.continueStroke(1, 2)
      game.continueStroke(2, 3) // drifts down: stays on row 1
      game.endStroke()
      expect(row(game, 1)).toBe('.###.')
      expect(row(game, 2)).toBe('.....')
    })

    it('can paint down a column', () => {
      const game = useNonogram(wide)
      game.startStroke(0, 4, 'fill')
      game.continueStroke(2, 4)
      game.endStroke()
      expect(game.board.value.map((r) => r[4])).toEqual(['filled', 'filled', 'filled'])
    })

    it('fills over filled cells instead of toggling them', () => {
      const game = useNonogram(wide)
      game.applyAction(1, 2, 'fill')
      game.startStroke(1, 0, 'fill')
      game.continueStroke(1, 4)
      game.endStroke()
      expect(row(game, 1)).toBe('#####')
    })

    it('erases only with the clear tool', () => {
      const game = useNonogram(wide)
      game.startStroke(1, 0, 'fill')
      game.continueStroke(1, 4)
      game.endStroke()
      game.startStroke(1, 1, 'clear')
      game.continueStroke(1, 3)
      game.endStroke()
      expect(row(game, 1)).toBe('#...#')
    })

    it('completes during a stroke and ignores the rest of it', () => {
      const game = useNonogram(wide)
      game.startStroke(0, 0, 'fill')
      game.continueStroke(0, 4)
      expect(game.completed.value).toBe(true)
      game.continueStroke(1, 4)
      game.endStroke()
      expect(row(game, 1)).toBe('.....')
    })

    it('ignores moves without an active stroke', () => {
      const game = useNonogram(wide)
      game.continueStroke(1, 1)
      game.startStroke(1, 0, 'fill')
      game.endStroke()
      game.continueStroke(1, 4)
      expect(row(game, 1)).toBe('#....')
    })
  })

  describe('restore and callbacks', () => {
    it('continues from a saved board and time', () => {
      const game = useNonogram(puzzle, {
        initialBoard: [
          ['filled', 'unknown'],
          ['unknown', 'unknown'],
        ],
        initialElapsedSeconds: 30,
      })
      expect(game.board.value[0]![0]).toBe('filled')
      expect(game.elapsedSeconds.value).toBe(30)
      game.applyAction(1, 1, 'fill')
      expect(game.completed.value).toBe(true)
      expect(game.elapsedSeconds.value).toBe(30)
    })

    it('ignores a saved board of the wrong size or one already solved', () => {
      const wrong = useNonogram(puzzle, { initialBoard: [['filled']], initialElapsedSeconds: 9 })
      expect(wrong.filledCount.value).toBe(0)
      expect(wrong.elapsedSeconds.value).toBe(0)
      const solved = useNonogram(puzzle, {
        initialBoard: [
          ['filled', 'unknown'],
          ['unknown', 'filled'],
        ],
      })
      expect(solved.filledCount.value).toBe(0)
      expect(solved.completed.value).toBe(false)
    })

    it('does not share the saved board', () => {
      const initialBoard: Board = [
        ['filled', 'unknown'],
        ['unknown', 'unknown'],
      ]
      const game = useNonogram(puzzle, { initialBoard })
      game.applyAction(0, 1, 'fill')
      expect(initialBoard[0]![1]).toBe('unknown')
    })

    it('calls onChange once per changing stroke and onComplete once', () => {
      const onChange = vi.fn()
      const onComplete = vi.fn()
      const game = useNonogram(puzzle, { onChange, onComplete })
      game.applyAction(0, 0, 'fill')
      expect(onChange).toHaveBeenCalledTimes(1)
      game.startStroke(0, 1, 'fill')
      game.endStroke()
      expect(onChange).toHaveBeenCalledTimes(2)
      // Strokes that change nothing do not report a change.
      game.applyAction(0, 1, 'fill')
      game.applyAction(1, 0, 'clear')
      game.startStroke(5, 5, 'fill')
      game.endStroke()
      expect(onChange).toHaveBeenCalledTimes(2)
      game.applyAction(0, 1, 'clear')
      expect(onChange).toHaveBeenCalledTimes(3)

      vi.advanceTimersByTime(4000)
      game.applyAction(1, 1, 'fill')
      expect(onComplete).toHaveBeenCalledTimes(1)
      expect(onComplete).toHaveBeenCalledWith({ elapsedSeconds: 4, hintsUsed: 0 })
      expect(onChange).toHaveBeenCalledTimes(3)
      game.applyAction(1, 1, 'clear')
      expect(onComplete).toHaveBeenCalledTimes(1)

      game.reset()
      expect(onChange).toHaveBeenCalledTimes(4)
    })
  })

  describe('undo and redo', () => {
    const wide = parsePuzzleSource({
      id: 'w',
      title: 'W',
      difficulty: 'easy',
      rows: ['#####', '.....', '.....'],
    })
    const row = (game: ReturnType<typeof useNonogram>, r: number) =>
      game.board.value[r]!.map((c) => (c === 'filled' ? '#' : '.')).join('')

    it('undoes and redoes a whole drag as one step', () => {
      const onChange = vi.fn()
      const game = useNonogram(wide, { onChange })
      expect(game.canUndo.value).toBe(false)
      game.startStroke(1, 0, 'fill')
      game.continueStroke(1, 3)
      game.endStroke()
      game.applyAction(2, 0, 'fill')
      expect(row(game, 1)).toBe('####.')

      game.undo()
      expect(row(game, 2)).toBe('.....')
      game.undo()
      expect(row(game, 1)).toBe('.....')
      expect(game.canUndo.value).toBe(false)
      expect(game.canRedo.value).toBe(true)

      game.redo()
      expect(row(game, 1)).toBe('####.')
      expect(onChange).toHaveBeenCalledTimes(5)
    })

    it('clears redo after a new action', () => {
      const game = useNonogram(wide)
      game.applyAction(1, 0, 'fill')
      game.undo()
      game.applyAction(2, 0, 'fill')
      expect(game.canRedo.value).toBe(false)
      game.redo()
      expect(row(game, 1)).toBe('.....')
    })

    it('undoes only the cells a stroke changed', () => {
      const game = useNonogram(wide)
      game.applyAction(1, 1, 'fill')
      game.startStroke(1, 0, 'fill')
      game.continueStroke(1, 4)
      game.endStroke()
      expect(row(game, 1)).toBe('#####')
      game.undo()
      expect(row(game, 1)).toBe('.#...')
    })

    it('is disabled during a drag and after completion', () => {
      const game = useNonogram(wide)
      game.applyAction(1, 0, 'fill')
      game.startStroke(2, 0, 'fill')
      game.undo()
      expect(row(game, 1)).toBe('#....')
      game.endStroke()
      game.undo()
      game.undo()
      game.startStroke(0, 0, 'fill')
      game.continueStroke(0, 4)
      game.endStroke()
      expect(game.completed.value).toBe(true)
      expect(game.canUndo.value).toBe(false)
      game.undo()
      expect(row(game, 0)).toBe('#####')
    })

    it('reset clears the history', () => {
      const game = useNonogram(wide)
      game.applyAction(1, 0, 'fill')
      game.reset()
      expect(game.canUndo.value).toBe(false)
      expect(game.canRedo.value).toBe(false)
    })
  })

  describe('hints', () => {
    it('reveals a wrong cell, marks it with a dot and counts the hint', () => {
      const onChange = vi.fn()
      const game = useNonogram(puzzle, { onChange })
      game.applyAction(0, 1, 'fill') // wrong
      game.setCursor(0, 0)
      expect(game.hint()).toEqual({ row: 0, col: 0 })
      expect(game.board.value[0]![0]).toBe('filled')
      expect(game.hinted.value[0]![0]).toBe(true)
      expect(game.hintsUsed.value).toBe(1)
      expect(game.hint()).toEqual({ row: 0, col: 1 })
      expect(game.board.value[0]![1]).toBe('unknown')
      expect(onChange).toHaveBeenCalledTimes(3)
    })

    it('can be undone but keeps the count', () => {
      const game = useNonogram(puzzle)
      game.hint()
      game.undo()
      expect(game.board.value[0]![0]).toBe('unknown')
      expect(game.hinted.value[0]![0]).toBe(false)
      expect(game.hintsUsed.value).toBe(1)
      game.redo()
      expect(game.hinted.value[0]![0]).toBe(true)
    })

    it('clears the hint marker when the cell changes', () => {
      const game = useNonogram(puzzle)
      game.hint()
      game.applyAction(0, 0, 'clear')
      expect(game.hinted.value[0]![0]).toBe(false)
    })

    it('completes the puzzle and reports the hints used', () => {
      const onComplete = vi.fn()
      const game = useNonogram(puzzle, { onComplete })
      game.applyAction(0, 0, 'fill')
      game.hint()
      expect(game.completed.value).toBe(true)
      expect(onComplete).toHaveBeenCalledWith({ elapsedSeconds: 0, hintsUsed: 1 })
      expect(game.hint()).toBeNull()
    })

    it('keeps the count through a reset until the puzzle is completed', () => {
      const game = useNonogram(puzzle)
      game.hint()
      game.reset()
      expect(game.hintsUsed.value).toBe(1)
      game.applyAction(0, 0, 'fill')
      game.applyAction(1, 1, 'fill')
      game.reset()
      expect(game.hintsUsed.value).toBe(0)
    })

    it('restores the hint count with a saved board', () => {
      const game = useNonogram(puzzle, {
        initialBoard: [
          ['filled', 'unknown'],
          ['unknown', 'unknown'],
        ],
        initialHintsUsed: 2,
      })
      expect(game.hintsUsed.value).toBe(2)
    })
  })
})
