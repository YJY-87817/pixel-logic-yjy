import { readonly, ref } from 'vue'
import type { Theme } from '@/types/game'
import { loadSettings, saveSettings } from './useGameStorage'

function systemTheme(): Theme {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref<Theme>(loadSettings().theme ?? systemTheme())

function apply(value: Theme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = value
}

/** App-wide light/dark theme. The first visit follows the system; a manual choice is saved. */
export function useTheme() {
  function setTheme(value: Theme) {
    theme.value = value
    apply(value)
    saveSettings({ theme: value })
  }

  return {
    theme: readonly(theme),
    setTheme,
    toggleTheme: () => setTheme(theme.value === 'dark' ? 'light' : 'dark'),
    /** Apply the current theme to the document without saving it. */
    applyTheme: () => apply(theme.value),
  }
}
