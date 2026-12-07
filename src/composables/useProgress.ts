import { computed } from 'vue'
import { decodeBoard, encodeBoard, isEmptyBoard } from '@/algorithms/boardCodec'
import { getPuzzleStatus } from '@/algorithms/progression'
import { puzzles } from '@/data/puzzles'
import type { Board, CellState, PuzzleDefinition, PuzzleStatus } from '@/types/game'
import { useGameStorage } from './useGameStorage'

export interface RestoredGame {
  board: Board
  elapsedSeconds: number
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
    return { board, elapsedSeconds: saved.elapsedSeconds }
  }

  /** Save an unfinished game. An untouched board removes the save instead. */
  function saveProgress(
    puzzleId: string,
    board: readonly (readonly CellState[])[],
    elapsedSeconds: number,
  ) {
    if (isEmptyBoard(board)) {
      delete state.progress[puzzleId]
    } else {
      state.progress[puzzleId] = {
        cells: encodeBoard(board),
        elapsedSeconds: Math.floor(elapsedSeconds),
        updatedAt: new Date().toISOString(),
      }
      state.lastPlayedId = puzzleId
    }
    persist()
  }

  function clearPuzzleProgress(puzzleId: string) {
    if (!state.progress[puzzleId]) return
    delete state.progress[puzzleId]
    persist()
  }

  /** Record a completion and drop the saved game. Returns whether it is a new best time. */
  function recordCompletion(puzzleId: string, seconds: number): { isNewBest: boolean } {
    const previous = state.records[puzzleId]
    const time = Math.floor(seconds)
    const isNewBest = previous !== undefined && time < previous.bestSeconds
    state.records[puzzleId] = {
      bestSeconds: previous ? Math.min(previous.bestSeconds, time) : time,
      completedAt: previous?.completedAt ?? new Date().toISOString(),
    }
    delete state.progress[puzzleId]
    state.lastPlayedId = puzzleId
    persist()
    return { isNewBest }
  }

  /** Remove every record and saved game. Settings are kept. */
  function clearAllProgress() {
    state.records = {}
    state.progress = {}
    state.lastPlayedId = null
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
