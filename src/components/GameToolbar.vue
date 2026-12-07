<script setup lang="ts">
import type { InputMode } from '@/types/game'

defineProps<{ mode: InputMode }>()
defineEmits<{ setMode: [mode: InputMode]; reset: [] }>()
</script>

<template>
  <div class="toolbar">
    <div class="modes" role="group" aria-label="操作模式">
      <button
        type="button"
        class="btn mode"
        :class="{ 'btn-primary': mode === 'fill' }"
        :aria-pressed="mode === 'fill'"
        @click="$emit('setMode', 'fill')"
      >
        <span aria-hidden="true">■</span> 填滿
      </button>
      <button
        type="button"
        class="btn mode"
        :class="{ 'btn-primary': mode === 'mark' }"
        :aria-pressed="mode === 'mark'"
        @click="$emit('setMode', 'mark')"
      >
        <span aria-hidden="true">×</span> 標記
      </button>
    </div>
    <button type="button" class="btn" @click="$emit('reset')">重置</button>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.modes {
  display: inline-flex;
  gap: 0.25rem;
}

.mode {
  min-width: 5.5rem;
}
</style>
