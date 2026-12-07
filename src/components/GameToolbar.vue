<script setup lang="ts">
import type { InputMode } from '@/types/game'

defineProps<{ mode: InputMode; canUndo: boolean; canRedo: boolean; hintsUsed: number }>()
defineEmits<{
  setMode: [mode: InputMode]
  undo: []
  redo: []
  hint: []
  reset: []
}>()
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
    <div class="history" role="group" aria-label="步驟">
      <button
        type="button"
        class="btn icon"
        :disabled="!canUndo"
        aria-label="復原"
        title="復原（Ctrl／⌘+Z）"
        @click="$emit('undo')"
      >
        <span aria-hidden="true">↶</span>
      </button>
      <button
        type="button"
        class="btn icon"
        :disabled="!canRedo"
        aria-label="重做"
        title="重做（Ctrl／⌘+Y）"
        @click="$emit('redo')"
      >
        <span aria-hidden="true">↷</span>
      </button>
    </div>
    <button type="button" class="btn" title="揭示一格（H）" @click="$emit('hint')">
      <span aria-hidden="true">💡</span> 提示<span v-if="hintsUsed > 0" class="count"
        >（已用 {{ hintsUsed }}）</span
      >
    </button>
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

.modes,
.history {
  display: inline-flex;
  gap: 0.25rem;
}

.icon {
  min-width: 2.75rem;
  font-size: 1.15rem;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.count {
  color: var(--muted);
  font-size: 0.85em;
}

.mode {
  min-width: 5.5rem;
}
</style>
