import { beforeAll, beforeEach } from 'vitest'
import { clearAchievementToasts } from '@/composables/useAchievements'
import { reloadGameStorage } from '@/composables/useGameStorage'
import { loadEtcherPuzzles } from '@/data/puzzles'

// Most tests use the full level library, which the app loads on demand.
beforeAll(async () => {
  await loadEtcherPuzzles()
})

// Each test starts from empty browser storage and a fresh shared state.
beforeEach(() => {
  localStorage.clear()
  reloadGameStorage()
  clearAchievementToasts()
})
