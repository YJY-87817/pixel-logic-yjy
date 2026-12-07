import { computed, watchEffect } from 'vue'
import type { Theme } from '@/types/game'
import { useSettings } from './useSettings'

function apply(value: Theme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = value
}

export const THEME_LABEL: Readonly<Record<Theme, string>> = {
  light: '亮色',
  dark: '暗色',
  contrast: '高對比',
}

export function nextTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : theme === 'dark' ? 'contrast' : 'light'
}

let installed = false

/**
 * App-wide theme: light, dark or high contrast. The first visit follows the system;
 * a manual choice is saved.
 */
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
    /** Cycle light → dark → high contrast → light. */
    toggleTheme: () => setTheme(nextTheme(theme.value)),
    /** Apply the current theme to the document now. */
    applyTheme: () => apply(theme.value),
  }
}
