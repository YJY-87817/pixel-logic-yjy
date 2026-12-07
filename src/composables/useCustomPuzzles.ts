import { computed } from 'vue'
import { encodeShareCode, MAX_TITLE_LENGTH } from '@/algorithms/shareCode'
import type { CustomPuzzle, PuzzleDefinition } from '@/types/game'
import { useGameStorage } from './useGameStorage'

export const CUSTOM_PREFIX = 'c-'
export const EDITOR_SIZES = [5, 10, 15, 20, 25] as const

export const rowsToSolution = (rows: readonly string[]) =>
  rows.map((row) => [...row].map((ch) => ch === '#'))
export const solutionToRows = (solution: readonly (readonly boolean[])[]) =>
  solution.map((row) => row.map((filled) => (filled ? '#' : '.')).join(''))

/** Puzzles made in the editor, kept in browser storage like other progress. */
export function useCustomPuzzles() {
  const { state, persist } = useGameStorage()

  /** Newest first. */
  const list = computed(() =>
    Object.entries(state.custom)
      .map(([id, puzzle]) => ({ id, ...puzzle }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  )

  function get(id: string): CustomPuzzle | undefined {
    return state.custom[id]
  }

  function create(size: number): string {
    let id: string
    do {
      id = `${CUSTOM_PREFIX}${Math.random().toString(36).slice(2, 10)}`
    } while (state.custom[id])
    const now = new Date().toISOString()
    state.custom[id] = {
      title: `我的關卡 ${Object.keys(state.custom).length + 1}`,
      rows: Array.from({ length: size }, () => '.'.repeat(size)),
      createdAt: now,
      updatedAt: now,
    }
    persist()
    return id
  }

  /** Save a drawing or title. Changing the picture clears the best time and saved game. */
  function update(id: string, patch: { title?: string; rows?: string[] }) {
    const puzzle = state.custom[id]
    if (!puzzle) return
    if (patch.title !== undefined) puzzle.title = patch.title.slice(0, MAX_TITLE_LENGTH)
    if (patch.rows && patch.rows.join() !== puzzle.rows.join()) {
      puzzle.rows = [...patch.rows]
      delete puzzle.bestSeconds
      delete state.progress[id]
    }
    puzzle.updatedAt = new Date().toISOString()
    persist()
  }

  function remove(id: string) {
    delete state.custom[id]
    delete state.progress[id]
    persist()
  }

  /** Record a play of the player's own puzzle. Returns whether it is a new best. */
  function recordCompletion(id: string, seconds: number, hintsUsed: number) {
    const puzzle = state.custom[id]
    if (!puzzle) return { isNewBest: false, bestSeconds: undefined }
    delete state.progress[id]
    const time = Math.floor(seconds)
    const best = puzzle.bestSeconds
    const isNewBest = hintsUsed === 0 && best !== undefined && time < best
    if (hintsUsed === 0) puzzle.bestSeconds = best === undefined ? time : Math.min(best, time)
    persist()
    return { isNewBest, bestSeconds: puzzle.bestSeconds }
  }

  function toDefinition(id: string): PuzzleDefinition | null {
    const puzzle = state.custom[id]
    if (!puzzle) return null
    return {
      id,
      title: puzzle.title.trim() || '我的關卡',
      width: puzzle.rows[0]!.length,
      height: puzzle.rows.length,
      solution: rowsToSolution(puzzle.rows),
      difficulty: 'normal',
    }
  }

  function shareCode(id: string): string | null {
    const puzzle = state.custom[id]
    return puzzle
      ? encodeShareCode({ title: puzzle.title, solution: rowsToSolution(puzzle.rows) })
      : null
  }

  return { list, get, create, update, remove, recordCompletion, toDefinition, shareCode }
}
