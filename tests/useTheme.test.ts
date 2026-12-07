import { describe, expect, it } from 'vitest'
import { readStorage } from '@/composables/useGameStorage'
import { nextTheme, useTheme } from '@/composables/useTheme'

describe('useTheme', () => {
  it('cycles light, dark and high contrast, applies it and saves it', () => {
    expect(nextTheme('light')).toBe('dark')
    expect(nextTheme('dark')).toBe('contrast')
    expect(nextTheme('contrast')).toBe('light')

    const { theme, setTheme, toggleTheme } = useTheme()
    setTheme('dark')
    toggleTheme()
    expect(theme.value).toBe('contrast')
    expect(document.documentElement.dataset.theme).toBe('contrast')
    expect(readStorage(localStorage).data.settings.theme).toBe('contrast')
  })
})
