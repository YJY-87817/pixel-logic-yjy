import { computed } from 'vue'
import { decodeBoard, encodeBoard, isEmptyBoard } from '@/algorithms/boardCodec'
import { computeStreaks, DAILY_PREFIX } from '@/algorithms/daily'
import { getPuzzleStatus } from '@/algorithms/progression'
import { puzzles } from '@/data/puzzles'
import type { Board, CellState, PuzzleDefinition, PuzzleStatus, RandomStats } from '@/types/game'
import { RECENT_SEEDS, useGameStorage } from './useGameStorage'

export interface RestoredGame {
  board: Board
  elapsedSeconds: number
  hintsUsed: number
  /** Win rule the saved game started with. */
  requireMarkingEmptyCells: boolean
}

export interface CompletionResult {
  /** Faster than a previous best time. */
  isNewBest: boolean
  /** Hints were used, so the time was not recorded. */
  usedHints: boolean
}

/** Completion records and unfinished games, kept in browser storage. */
export function useProgress() {
  const { state, persist } = useGameStorage()

  const records = computed(() => state.records)
  const progress = computed(() => state.progress)

  /** The most recently played puzzle, if it still has an unfinished game. */
  const continuePuzzleId = computed(() => {
    const id = state.lastPlayedId
    return id && state.progress[id] && puzzles.some((p) => p.id === id) ? id : null
  })

  const completedCount = computed(
    () => puzzles.filter((p) => state.records[p.id] !== undefined).length,
  )

  function statusOf(puzzle: PuzzleDefinition): PuzzleStatus {
    return getPuzzleStatus(puzzle, puzzles, state.records, state.progress)
  }

  /** Saved game for a puzzle, or `null`. A save that no longer fits the puzzle is removed. */
  function loadProgress(puzzle: PuzzleDefinition): RestoredGame | null {
    const saved = state.progress[puzzle.id]
    if (!saved) return null
    const board = decodeBoard(saved.cells, puzzle.width, puzzle.height)
    if (!board) {
      delete state.progress[puzzle.id]
      persist()
      return null
    }
    return {
      board,
      elapsedSeconds: saved.elapsedSeconds,
      hintsUsed: saved.hintsUsed ?? 0,
      requireMarkingEmptyCells: saved.requireMarkingEmptyCells ?? false,
    }
  }

  /**
   * Save an unfinished game. An untouched board removes the save instead.
   * `replacePrefix` removes other saves whose id starts with it, so only one random game
   * per size is kept. Only built-in puzzles become the home page's "continue" game.
   */
  function saveProgress(
    puzzleId: string,
    board: readonly (readonly CellState[])[],
    elapsedSeconds: number,
    hintsUsed = 0,
    options: { replacePrefix?: string; requireMarkingEmptyCells?: boolean } = {},
  ) {
    const { replacePrefix, requireMarkingEmptyCells } = options
    if (replacePrefix) {
      for (const id of Object.keys(state.progress)) {
        if (id !== puzzleId && id.startsWith(replacePrefix)) delete state.progress[id]
      }
    }
    // An empty board is not worth keeping, unless hints were used: they must stay counted.
    if (isEmptyBoard(board) && hintsUsed === 0) {
      delete state.progress[puzzleId]
    } else {
      state.progress[puzzleId] = {
        cells: encodeBoard(board),
        elapsedSeconds: Math.floor(elapsedSeconds),
        ...(hintsUsed > 0 ? { hintsUsed } : {}),
        ...(requireMarkingEmptyCells ? { requireMarkingEmptyCells: true } : {}),
        updatedAt: new Date().toISOString(),
      }
      if (puzzles.some((p) => p.id === puzzleId)) state.lastPlayedId = puzzleId
    }
    persist()
  }

  /** Id of a saved unfinished game whose id starts with `prefix`, if any. */
  function findProgressId(prefix: string): string | null {
    return Object.keys(state.progress).find((id) => id.startsWith(prefix)) ?? null
  }

  const randomStats = computed(() => state.randomStats)

  /**
   * Count a random puzzle of `size` as completed; hints keep the time out of the best.
   * Replaying a recently counted seed changes nothing (`repeated`), so the same puzzle
   * cannot be solved again and again for stats or achievements.
   */
  function recordRandomCompletion(
    size: number,
    seconds: number,
    hintsUsed = 0,
    puzzleId?: string,
    seed?: number,
  ): CompletionResult & { stats: RandomStats; repeated: boolean } {
    const previous = state.randomStats[size]
    const usedHints = hintsUsed > 0
    if (puzzleId) delete state.progress[puzzleId]
    if (previous && seed !== undefined && previous.recentSeeds?.includes(seed)) {
      persist()
      return { isNewBest: false, usedHints, stats: previous, repeated: true }
    }
    const time = Math.floor(seconds)
    const best = previous?.bestSeconds
    const isNewBest = !usedHints && best !== undefined && time < best
    const recentSeeds =
      seed === undefined
        ? previous?.recentSeeds
        : [...(previous?.recentSeeds ?? []), seed].slice(-RECENT_SEEDS)
    const stats: RandomStats = {
      completed: (previous?.completed ?? 0) + 1,
      ...(usedHints
        ? best !== undefined
          ? { bestSeconds: best }
          : {}
        : { bestSeconds: best === undefined ? time : Math.min(best, time) }),
      ...(recentSeeds ? { recentSeeds } : {}),
    }
    state.randomStats[size] = stats
    persist()
    return { isNewBest, usedHints, stats, repeated: false }
  }

  function clearPuzzleProgress(puzzleId: string) {
    if (!state.progress[puzzleId]) return
    delete state.progress[puzzleId]
    persist()
  }

  /**
   * Record a completion and drop the saved game. A completion that used hints counts as
   * completed (and unlocks) but never sets the best time.
   */
  function recordCompletion(puzzleId: string, seconds: number, hintsUsed = 0): CompletionResult {
    const previous = state.records[puzzleId]
    const completedAt = previous?.completedAt ?? new Date().toISOString()
    const usedHints = hintsUsed > 0
    let isNewBest = false
    if (usedHints) {
      state.records[puzzleId] = previous ?? { completedAt }
    } else {
      const time = Math.floor(seconds)
      const best = previous?.bestSeconds
      isNewBest = previous !== undefined && (best === undefined || time < best)
      state.records[puzzleId] = {
        bestSeconds: best === undefined ? time : Math.min(best, time),
        completedAt,
      }
    }
    delete state.progress[puzzleId]
    if (puzzles.some((p) => p.id === puzzleId)) state.lastPlayedId = puzzleId
    persist()
    return { isNewBest, usedHints }
  }

  const daily = computed(() => state.daily)

  function dailyStreaks(today: string) {
    return computeStreaks(Object.keys(state.daily), today)
  }

  /** Record a daily challenge completion; hints keep the time out of the day's best. */
  function recordDailyCompletion(date: string, seconds: number, hintsUsed = 0): CompletionResult {
    const previous = state.daily[date]
    const usedHints = hintsUsed > 0
    const time = Math.floor(seconds)
    const best = previous?.bestSeconds
    const isNewBest = !usedHints && previous !== undefined && (best === undefined || time < best)
    const completedAt = previous?.completedAt ?? new Date().toISOString()
    state.daily[date] = usedHints
      ? { completedAt, ...(best !== undefined ? { bestSeconds: best } : {}) }
      : { completedAt, bestSeconds: best === undefined ? time : Math.min(best, time) }
    delete state.progress[`${DAILY_PREFIX}${date}`]
    persist()
    return { isNewBest, usedHints }
  }

  /** Remove every record and saved game. Settings and the player's own puzzles are kept. */
  function clearAllProgress() {
    state.records = {}
    state.progress = {}
    state.lastPlayedId = null
    state.randomStats = {}
    state.daily = {}
    state.endless = { solved: 0, seed: null, best: 0 }
    state.timed = {}
    state.achievements = {}
    // The player's own puzzles are kept; only their play results are cleared.
    for (const puzzle of Object.values(state.custom)) delete puzzle.bestSeconds
    persist()
  }

  return {
    records,
    progress,
    randomStats,
    daily,
    dailyStreaks,
    continuePuzzleId,
    completedCount,
    statusOf,
    loadProgress,
    saveProgress,
    findProgressId,
    clearPuzzleProgress,
    recordRandomCompletion,
    recordDailyCompletion,
    recordCompletion,
    clearAllProgress,
  }
}
