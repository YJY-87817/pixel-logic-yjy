import { computed } from 'vue'
import type { GameSettings, Theme } from '@/types/game'
import { useGameStorage } from './useGameStorage'

function systemTheme(): Theme {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Player settings with defaults applied. Only values the player changed are stored. */
export function useSettings() {
  const { state, persist } = useGameStorage()

  const settings = computed<GameSettings>(() => ({
    theme: state.settings.theme ?? systemTheme(),
    showTimer: state.settings.showTimer ?? true,
    requireMarkingEmptyCells: state.settings.requireMarkingEmptyCells ?? false,
    soundEnabled: state.settings.soundEnabled ?? false,
  }))

  function updateSettings(patch: Partial<GameSettings>) {
    Object.assign(state.settings, patch)
    persist()
  }

  return { settings, updateSettings }
}
