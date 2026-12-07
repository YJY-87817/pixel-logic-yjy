<script setup lang="ts">
import type { CellAction } from '@/types/game'

withDefaults(
  defineProps<{
    mode: CellAction
    canUndo: boolean
    canRedo: boolean
    hintsUsed: number
    /** Show the hint button (hidden in timed games). */
    allowHints?: boolean
    /** Show the "move" button (large boards). */
    canPan?: boolean
    panning?: boolean
  }>(),
  { allowHints: true },
)
defineEmits<{
  setMode: [mode: CellAction]
  togglePan: []
  undo: []
  redo: []
  hint: []
  reset: []
}>()
</script>

<template>
  <div class="toolbar">
    <div class="modes" role="group" aria-label="工具">
      <button
        type="button"
        class="btn mode"
        :class="{ 'btn-primary': !panning && mode === 'fill' }"
        :aria-pressed="!panning && mode === 'fill'"
        @click="$emit('setMode', 'fill')"
      >
        <span aria-hidden="true">■</span> 填滿
      </button>
      <button
        type="button"
        class="btn mode"
        :class="{ 'btn-primary': !panning && mode === 'clear' }"
        :aria-pressed="!panning && mode === 'clear'"
        @click="$emit('setMode', 'clear')"
      >
        <span aria-hidden="true">□</span> 清除
      </button>
      <button
        v-if="canPan"
        type="button"
        class="btn mode"
        :class="{ 'btn-primary': panning }"
        :aria-pressed="!!panning"
        title="拖曳時捲動棋盤，不會填格"
        @click="$emit('togglePan')"
      >
        <span aria-hidden="true">✥</span> 移動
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
    <button
      v-if="allowHints"
      type="button"
      class="btn"
      title="揭示一格（H）"
      @click="$emit('hint')"
    >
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
