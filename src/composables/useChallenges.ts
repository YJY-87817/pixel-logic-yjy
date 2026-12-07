import { computed } from 'vue'
import { randomSeed } from '@/algorithms/random'
import type { TimedStats } from '@/types/game'
import { useGameStorage } from './useGameStorage'

/** Endless and timed mode results. */
export function useChallenges() {
  const { state, persist } = useGameStorage()

  const endless = computed(() => state.endless)
  const timed = computed(() => state.timed)

  /** The run in progress, starting one if there is none. */
  function currentRun(): { seed: number; index: number } {
    if (state.endless.seed === null) {
      state.endless.seed = randomSeed()
      state.endless.solved = 0
      persist()
    }
    return { seed: state.endless.seed, index: state.endless.solved }
  }

  /** Count a solved endless puzzle. Returns the run length and whether it is a new best. */
  function recordEndlessSolve(seed: number, index: number) {
    // Ignore stale pages (an old run, or a puzzle already counted).
    if (state.endless.seed !== seed || state.endless.solved !== index) {
      return { solved: state.endless.solved, isNewBest: false }
    }
    state.endless.solved += 1
    const isNewBest = state.endless.solved > state.endless.best
    if (isNewBest) state.endless.best = state.endless.solved
    persist()
    return { solved: state.endless.solved, isNewBest }
  }

  /** End the current run; the next visit starts a new one. */
  function endRun() {
    state.endless.seed = null
    state.endless.solved = 0
    persist()
  }

  function stats(size: number): TimedStats {
    return state.timed[size] ?? { attempts: 0, successes: 0 }
  }

  /** Count a timed attempt as soon as it starts, so leaving early still counts. */
  function startTimed(size: number) {
    const current = stats(size)
    state.timed[size] = { ...current, attempts: current.attempts + 1 }
    persist()
  }

  function recordTimedSuccess(size: number, seconds: number, hintsUsed = 0) {
    const current = stats(size)
    const time = Math.floor(seconds)
    const best = current.bestSeconds
    const isNewBest = hintsUsed === 0 && best !== undefined && time < best
    state.timed[size] = {
      ...current,
      successes: Math.min(current.successes + 1, current.attempts),
      ...(hintsUsed === 0 ? { bestSeconds: best === undefined ? time : Math.min(best, time) } : {}),
    }
    persist()
    return { isNewBest, bestSeconds: state.timed[size]!.bestSeconds }
  }

  return {
    endless,
    timed,
    currentRun,
    recordEndlessSolve,
    endRun,
    stats,
    startTimed,
    recordTimedSuccess,
  }
}
