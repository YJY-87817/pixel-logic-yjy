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
  requireMarkingEmptyCells: boolean
}

export interface CompletionResult {
  isNewBest: boolean
  usedHints: boolean
}

export function useProgress() {
  const { state, persist } = useGameStorage()
  const records = computed(() => state.records)
  const progress = computed(() => state.progress)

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

  function saveProgress(
    puzzleId: string,
    board: readonly (readonly CellState[])[],
    elapsedSeconds: number,
    hintsUsed = 0,
    options: { requireMarkingEmptyCells?: boolean } = {},
  ) {
    const { requireMarkingEmptyCells } = options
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

  function clearAllProgress() {
    state.records = {}
    state.progress = {}
    state.lastPlayedId = null
    state.achievements = {}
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
