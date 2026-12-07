<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()
const label = computed(() => (theme.value === 'dark' ? '切換為亮色主題' : '切換為暗色主題'))
</script>

<template>
  <button
    type="button"
    class="btn theme-toggle"
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <span aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
    <span class="theme-text">{{ theme === 'dark' ? '亮色' : '暗色' }}</span>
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
