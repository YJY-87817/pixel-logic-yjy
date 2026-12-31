import type {
  PuzzleDefinition,
  PuzzleRecord,
  PuzzleStatus,
  SavedProgress,
  Solution,
} from '@/types/game'
import { hashShareCode } from './shareCode'

export type Records = Readonly<Record<string, PuzzleRecord>>
export type ProgressMap = Readonly<Record<string, SavedProgress>>

/** Every built-in puzzle is available immediately; grouping is based only on board size. */
export function getPuzzleStatus(
  puzzle: PuzzleDefinition,
  records: Records,
  progress: ProgressMap,
): PuzzleStatus {
  if (records[puzzle.id]) return 'completed'
  return progress[puzzle.id] ? 'inProgress' : 'new'
}

const SIZE_BAND_STEP = 5

/** Size range a board belongs to, by its longer side: "5" (up to 5), "6-10", "11-15" and so on. */
export function getSizeBand(puzzle: Pick<PuzzleDefinition, 'width' | 'height'>): {
  id: string
  label: string
} {
  const upper = Math.ceil(Math.max(puzzle.width, puzzle.height) / SIZE_BAND_STEP) * SIZE_BAND_STEP
  if (upper <= SIZE_BAND_STEP) return { id: '5', label: '5 以下' }
  const lower = upper - SIZE_BAND_STEP + 1
  return { id: `${lower}-${upper}`, label: `${lower}–${upper}` }
}

/** Short fingerprint of an answer, to notice when a puzzle's picture was replaced. */
export function getAnswerId(solution: Solution): string {
  const rows = solution.map((row) => row.map((filled) => (filled ? '#' : '.')).join(''))
  return hashShareCode(rows.join('/')).toString(36)
}

/**
 * Whether a saved game was played on the puzzle's current answer. Saves without a fingerprint
 * are trusted unless the puzzle's answer was replaced before fingerprints were stored.
 */
export function isSaveForPuzzle(
  save: SavedProgress,
  puzzle: PuzzleDefinition,
  replacedIds: ReadonlySet<string>,
): boolean {
  if (save.answerId === undefined) return !replacedIds.has(puzzle.id)
  return save.answerId === getAnswerId(puzzle.solution)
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
