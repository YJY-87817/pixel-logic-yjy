import type { PuzzleDefinition, PuzzleRecord, PuzzleStatus, SavedProgress } from '@/types/game'

export type Records = Readonly<Record<string, PuzzleRecord>>
export type ProgressMap = Readonly<Record<string, SavedProgress>>

/** Every built-in puzzle is available immediately; grouping is based only on board size. */
export function getPuzzleStatus(
  puzzle: PuzzleDefinition,
  _puzzles: readonly PuzzleDefinition[],
  records: Records,
  progress: ProgressMap,
): PuzzleStatus {
  if (records[puzzle.id]) return 'completed'
  return progress[puzzle.id] ? 'inProgress' : 'new'
}

/** First unfinished puzzle in board-size order; the first puzzle when everything is done. */
export function findStartPuzzle(
  puzzles: readonly PuzzleDefinition[],
  records: Records,
): PuzzleDefinition | undefined {
  return puzzles.find((p) => !records[p.id]) ?? puzzles[0]
}

/** Next puzzle in board-size order after currentId, if any. */
export function findNextPuzzle(
  currentId: string,
  puzzles: readonly PuzzleDefinition[],
): PuzzleDefinition | undefined {
  const index = puzzles.findIndex((p) => p.id === currentId)
  return index < 0 ? undefined : puzzles[index + 1]
}
