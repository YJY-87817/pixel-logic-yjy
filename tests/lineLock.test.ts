import { describe, expect, it } from 'vitest'
import { useNonogram } from '@/composables/useNonogram'
import type { PuzzleDefinition } from '@/types/game'

const toPuzzle = (rows: string[]): PuzzleDefinition => ({
  id: 't',
  title: 't',
  width: rows[0]!.length,
  height: rows.length,
  solution: rows.map((row) => [...row].map((c) => c === '#')),
})

const puzzle = toPuzzle(['##.', '..#', '#..'])
const row = (game: ReturnType<typeof useNonogram>, r: number) => game.board.value[r]

describe('line lock', () => {
  it('locks a solved row, marks its empty cells and ignores further actions', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    expect(game.isLocked(0, 0)).toBe(false)
    game.applyAction(0, 1, 'fill')
    expect(row(game, 0)).toEqual(['filled', 'filled', 'marked'])
    game.applyAction(0, 0, 'fill')
    game.applyAction(0, 2, 'mark')
    expect(row(game, 0)).toEqual(['filled', 'filled', 'marked'])
  })

  it('keeps locked cells through undo and redo, until a reset', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 0, 'fill')
    game.applyAction(0, 1, 'fill')
    expect(game.canUndo.value).toBe(false)
    game.undo()
    expect(row(game, 0)).toEqual(['filled', 'filled', 'marked'])
    game.reset()
    expect(row(game, 0)).toEqual(['unknown', 'unknown', 'unknown'])
    expect(game.isLocked(0, 0)).toBe(false)
  })

  it('does not lock a row that has an extra filled cell', () => {
    const game = useNonogram(puzzle)
    for (const col of [2, 0, 1]) game.applyAction(0, col, 'fill')
    expect(game.isLocked(0, 0)).toBe(false)
    game.applyAction(0, 2, 'fill')
    expect(game.isLocked(0, 0)).toBe(true)
  })

  it('stops a drag from changing cells it has just locked', () => {
    const game = useNonogram(puzzle)
    game.applyAction(0, 2, 'fill')
    game.applyAction(0, 1, 'fill')
    game.applyAction(0, 0, 'fill')
    // Removing the extra cell solves the row; dragging on must not unfill the rest.
    game.startStroke(0, 2, 'fill')
    game.continueStroke(0, 0)
    game.endStroke()
    expect(row(game, 0)).toEqual(['filled', 'filled', 'marked'])
  })

  it('locks a line with nothing to fill from the start without saving its marks', () => {
    const game = useNonogram(toPuzzle(['#.', '..']))
    expect(row(game, 1)).toEqual(['marked', 'marked'])
    expect(game.savedBoard().flat()).toEqual(['unknown', 'unknown', 'unknown', 'unknown'])
    expect(game.canUndo.value).toBe(false)
  })

  it('completes when undo leaves a solved board', () => {
    const game = useNonogram(toPuzzle(['##', '##']))
    game.applyAction(0, 0, 'fill')
    game.applyAction(0, 0, 'fill')
    game.applyAction(1, 0, 'fill')
    game.applyAction(1, 1, 'fill')
    game.applyAction(0, 1, 'fill')
    expect(game.completed.value).toBe(false)
    game.undo()
    expect(game.completed.value).toBe(true)
  })
})
