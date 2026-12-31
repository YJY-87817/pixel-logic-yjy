import { computed, ref } from 'vue'
import { evaluateAchievements, type AchievementStatus } from '@/algorithms/achievements'
import { puzzles } from '@/data/puzzles'
import { useGameStorage } from './useGameStorage'

export interface Achievement extends AchievementStatus {
  unlockedAt?: string
}

/** Achievements unlocked during this visit, shown as toasts until dismissed. */
const toasts = ref<Achievement[]>([])

/** Drop all pending toasts (used when storage is reloaded, e.g. in tests). */
export function clearAchievementToasts() {
  toasts.value = []
}

/**
 * Achievements derived from saved data, with the time each was first unlocked. Once unlocked,
 * an achievement stays unlocked, even if a later change to the puzzles moves its goal.
 */
export function useAchievements() {
  const { state, persist } = useGameStorage()

  const achievements = computed<Achievement[]>(() =>
    evaluateAchievements(state, puzzles).map((a) => ({
      ...a,
      ...(state.achievements[a.id] ? { unlocked: true, unlockedAt: state.achievements[a.id] } : {}),
    })),
  )
  const unlockedCount = computed(() => achievements.value.filter((a) => a.unlocked).length)

  /**
   * Store unlock times for newly earned achievements and return them.
   * With `announce`, they are also queued as toasts.
   */
  function sync(announce = true): Achievement[] {
    const now = new Date().toISOString()
    const fresh = achievements.value.filter((a) => a.unlocked && !state.achievements[a.id])
    if (fresh.length === 0) return []
    for (const a of fresh) state.achievements[a.id] = now
    persist()
    if (announce) toasts.value = [...toasts.value, ...fresh.map((a) => ({ ...a, unlockedAt: now }))]
    return fresh
  }

  function dismiss(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { achievements, unlockedCount, sync, toasts, dismiss }
}
