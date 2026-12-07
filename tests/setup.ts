import { beforeEach } from 'vitest'
import { reloadGameStorage } from '@/composables/useGameStorage'

// Each test starts from empty browser storage and a fresh shared state.
beforeEach(() => {
  localStorage.clear()
  reloadGameStorage()
})
