import type {
  Difficulty,
  PuzzleDefinition,
  PuzzleRecord,
  PuzzleStatus,
  SavedProgress,
} from '@/types/game'

export type Records = Readonly<Record<string, PuzzleRecord>>
export type ProgressMap = Readonly<Record<string, SavedProgress>>

export const DIFFICULTY_ORDER: readonly Difficulty[] = ['easy', 'normal', 'hard']

/** Difficulty a player must have completed one puzzle of to unlock each group. */
export const UNLOCK_REQUIREMENT: Readonly<Record<Difficulty, Difficulty | null>> = {
  easy: null,
  normal: 'easy',
  hard: 'normal',
}

export function isDifficultyUnlocked(
  difficulty: Difficulty,
  puzzles: readonly PuzzleDefinition[],
  records: Records,
): boolean {
  const required = UNLOCK_REQUIREMENT[difficulty]
  if (!required) return true
  return puzzles.some((p) => p.difficulty === required && records[p.id] !== undefined)
}

export function isUnlocked(
  puzzle: PuzzleDefinition,
  puzzles: readonly PuzzleDefinition[],
  records: Records,
): boolean {
  return isDifficultyUnlocked(puzzle.difficulty, puzzles, records)
}

/** Completed wins over locked, so a finished puzzle never appears locked again. */
export function getPuzzleStatus(
  puzzle: PuzzleDefinition,
  puzzles: readonly PuzzleDefinition[],
  records: Records,
  progress: ProgressMap,
): PuzzleStatus {
  if (records[puzzle.id]) return 'completed'
  if (!isUnlocked(puzzle, puzzles, records)) return 'locked'
  return progress[puzzle.id] ? 'inProgress' : 'new'
}

/** First unlocked, unfinished puzzle; the first puzzle when everything is done. */
export function findStartPuzzle(
  puzzles: readonly PuzzleDefinition[],
  records: Records,
): PuzzleDefinition | undefined {
  return puzzles.find((p) => !records[p.id] && isUnlocked(p, puzzles, records)) ?? puzzles[0]
}

/** Next unlocked puzzle after `currentId` in list order, if any. */
export function findNextPuzzle(
  currentId: string,
  puzzles: readonly PuzzleDefinition[],
  records: Records,
): PuzzleDefinition | undefined {
  const index = puzzles.findIndex((p) => p.id === currentId)
  if (index < 0) return undefined
  return puzzles.slice(index + 1).find((p) => isUnlocked(p, puzzles, records))
}
