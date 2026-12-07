import { computed, watchEffect } from 'vue'
import type { Theme } from '@/types/game'
import { useSettings } from './useSettings'

function apply(value: Theme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = value
}

let installed = false

/** App-wide light/dark theme. The first visit follows the system; a manual choice is saved. */
export function useTheme() {
  const { settings, updateSettings } = useSettings()
  const theme = computed(() => settings.value.theme)

  // Keep the document in sync with the stored theme for the whole app's lifetime.
  if (!installed) {
    installed = true
    watchEffect(() => apply(theme.value), { flush: 'sync' })
  }

  const setTheme = (value: Theme) => updateSettings({ theme: value })

  return {
    theme,
    setTheme,
    toggleTheme: () => setTheme(theme.value === 'dark' ? 'light' : 'dark'),
    /** Apply the current theme to the document now. */
    applyTheme: () => apply(theme.value),
  }
}
