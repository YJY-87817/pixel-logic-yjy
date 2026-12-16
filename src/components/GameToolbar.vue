<script setup lang="ts">
import type { InputMode } from '@/types/game'

defineProps<{
  mode: InputMode
  canUndo: boolean
  canRedo: boolean
  hintsUsed: number
  canPan?: boolean
  panning?: boolean
}>()
defineEmits<{
  setMode: [mode: InputMode]
  togglePan: []
  undo: []
  redo: []
  hint: []
  reset: []
}>()
</script>

<template>
  <div class="toolbar" role="group" aria-label="遊戲操作">
    <div class="toolbar-group mode-group" role="group" aria-label="操作模式">
      <span class="group-label">作答模式</span>
      <div class="modes">
        <button
          type="button"
          class="btn mode"
          aria-label="填滿"
          title="填滿"
          :class="{ 'btn-primary': !panning && mode === 'fill' }"
          :aria-pressed="!panning && mode === 'fill'"
          @click="$emit('setMode', 'fill')"
        >
          <span aria-hidden="true">■</span>
        </button>
        <button
          type="button"
          class="btn mode"
          aria-label="標記"
          title="標記（X）"
          :class="{ 'btn-primary': !panning && mode === 'mark' }"
          :aria-pressed="!panning && mode === 'mark'"
          @click="$emit('setMode', 'mark')"
        >
          <span aria-hidden="true">×</span>
        </button>
        <button
          v-if="canPan"
          type="button"
          class="btn mode"
          :class="{ 'btn-primary': panning }"
          :aria-pressed="!!panning"
          aria-label="移動"
          title="移動：拖曳時捲動棋盤，不會填格"
          @click="$emit('togglePan')"
        >
          <span aria-hidden="true">✥</span>
        </button>
      </div>
    </div>

    <div class="toolbar-group history-group" role="group" aria-label="步驟控制">
      <span class="group-label">步驟</span>
      <div class="history">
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
    </div>

    <div class="toolbar-group utility-group">
      <span class="group-label">其他</span>
      <div class="utilities">
        <button
          type="button"
          class="btn hint-button"
          :aria-label="hintsUsed > 0 ? `提示，已用 ${hintsUsed} 次` : '提示'"
          title="提示：揭示一格（H）"
          @click="$emit('hint')"
        >
          <span aria-hidden="true">💡</span>
          <span v-if="hintsUsed > 0" class="count" aria-hidden="true">{{ hintsUsed }}</span>
        </button>
        <button
          type="button"
          class="btn icon reset-button"
          aria-label="重置"
          title="重置"
          @click="$emit('reset')"
        >
          <span aria-hidden="true">🗑</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.toolbar-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.group-label {
  padding-left: 0.2rem;
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.modes,
.history,
.utilities {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.mode {
  min-width: 3.2rem;
}

.icon {
  min-width: 2.25rem;
  font-size: 1rem;
}

.toolbar .btn {
  min-height: 2.25rem;
  padding: 0.25rem 0.5rem;
}

.hint-button {
  border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
}

.hint-button > span:first-child {
  color: var(--accent);
}

.count {
  padding-left: 0.15rem;
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 500;
}

.reset-button {
  color: var(--muted);
}

@media (max-width: 640px) {
  /* Every button on one row, so the sticky bar stays short and needs no collapsing. */
  .toolbar {
    position: sticky;
    bottom: max(0.4rem, env(safe-area-inset-bottom));
    z-index: 4;
    flex-wrap: nowrap;
    gap: 0.2rem;
    padding: 0.35rem;
    background: color-mix(in srgb, var(--surface) 94%, transparent);
    box-shadow: var(--shadow-floating);
    backdrop-filter: blur(14px);
  }

  .group-label {
    display: none;
  }

  .toolbar-group,
  .modes,
  .history,
  .utilities {
    display: flex;
    flex: none;
    flex-direction: row;
    gap: 0.2rem;
  }

  /* Up to seven buttons must fit a 320px screen without overlapping. */
  .toolbar .btn {
    width: clamp(2rem, calc((100vw - 5rem) / 7), 2.6rem);
    min-width: 0;
    padding-inline: 0;
    white-space: nowrap;
  }

  /* The hint button grows to fit its use count. */
  .toolbar .hint-button {
    width: auto;
    min-width: clamp(2rem, calc((100vw - 5rem) / 7), 2.6rem);
    padding-inline: 0.3rem;
  }
}
</style>
