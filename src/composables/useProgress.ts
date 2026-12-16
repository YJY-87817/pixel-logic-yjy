import { computed } from 'vue'
import { decodeBoard, encodeBoard, isEmptyBoard } from '@/algorithms/boardCodec'
import { getPuzzleStatus } from '@/algorithms/progression'
import { puzzles } from '@/data/puzzles'
import type { Board, CellState, PuzzleDefinition, PuzzleStatus } from '@/types/game'
import { useGameStorage } from './useGameStorage'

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
    return getPuzzleStatus(puzzle, state.records, state.progress)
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
   * `replacePrefix` removes other saves whose id starts with it, so only one game of that
   * kind (e.g. shared puzzles) is kept and storage cannot grow without bound.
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

  /** Remove every record and saved game. Settings and the player's own puzzles are kept. */
  function clearAllProgress() {
    state.records = {}
    state.progress = {}
    state.lastPlayedId = null
    state.achievements = {}
    // The player's own puzzles are kept; only their play results are cleared.
    for (const puzzle of Object.values(state.custom)) delete puzzle.bestSeconds
    persist()
  }

  return {
    records,
    progress,
    continuePuzzleId,
    completedCount,
    statusOf,
    loadProgress,
    saveProgress,
    clearPuzzleProgress,
    recordCompletion,
    clearAllProgress,
  }
}
