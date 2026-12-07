<script setup lang="ts">
import { computed } from 'vue'
import { nextTheme, THEME_LABEL, useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()
const ICON = { light: '☾', dark: '◐', contrast: '☀' } as const
const next = computed(() => nextTheme(theme.value))
const label = computed(() => `切換為${THEME_LABEL[next.value]}主題`)
</script>

<template>
  <button
    type="button"
    class="btn theme-toggle"
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <span aria-hidden="true">{{ ICON[theme] }}</span>
    <span class="theme-text">{{ THEME_LABEL[next] }}</span>
  </button>
</template>

<style scoped>
.theme-toggle {
  min-width: 2.5rem;
  padding-inline: 0.6rem;
}

@media (max-width: 480px) {
  .theme-text {
    display: none;
  }
}
</style>
