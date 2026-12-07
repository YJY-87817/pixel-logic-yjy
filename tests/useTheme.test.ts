import { describe, expect, it } from 'vitest'
import { loadSettings } from '@/composables/useGameStorage'
import { useTheme } from '@/composables/useTheme'

describe('useTheme', () => {
  it('toggles the theme, applies it to the document and saves it', () => {
    const { theme, toggleTheme } = useTheme()
    const before = theme.value
    toggleTheme()
    const after = theme.value
    expect(after).not.toBe(before)
    expect(document.documentElement.dataset.theme).toBe(after)
    expect(loadSettings(localStorage).theme).toBe(after)
  })
})
