<script setup lang="ts">
import { ref } from 'vue'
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

/** Narrow screens only: hide everything but the mode buttons, to give the board more room. */
const collapsed = ref(false)
</script>

<template>
  <div class="toolbar" :class="{ collapsed }" role="group" aria-label="遊戲操作">
    <div class="toolbar-group mode-group" role="group" aria-label="操作模式">
      <span class="group-label">作答模式</span>
      <div class="modes">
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
          :class="{ 'btn-primary': !panning && mode === 'mark' }"
          :aria-pressed="!panning && mode === 'mark'"
          @click="$emit('setMode', 'mark')"
        >
          <span aria-hidden="true">×</span> 標記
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
    </div>

    <button
      type="button"
      class="btn collapse-toggle"
      :aria-expanded="!collapsed"
      @click="collapsed = !collapsed"
    >
      {{ collapsed ? '展開' : '收合' }}
      <span aria-hidden="true">{{ collapsed ? '▴' : '▾' }}</span>
    </button>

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
        <button type="button" class="btn hint-button" title="揭示一格（H）" @click="$emit('hint')">
          <span aria-hidden="true">💡</span>
          提示
          <span v-if="hintsUsed > 0" class="count">已用 {{ hintsUsed }}</span>
        </button>
        <button type="button" class="btn reset-button" @click="$emit('reset')">重置</button>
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
  padding: 0.8rem 0.9rem;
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
  min-width: 5.1rem;
}

.icon {
  min-width: 2.8rem;
  font-size: 1.15rem;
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

.collapse-toggle {
  display: none;
}

@media (max-width: 640px) {
  .toolbar {
    position: sticky;
    bottom: max(0.4rem, env(safe-area-inset-bottom));
    z-index: 4;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    justify-content: stretch;
    gap: 0.55rem;
    padding: 0.65rem;
    border-radius: 1rem;
    background: color-mix(in srgb, var(--surface) 94%, transparent);
    box-shadow: var(--shadow-floating);
    backdrop-filter: blur(14px);
  }

  .group-label {
    display: none;
  }

  .mode-group {
    grid-column: 1 / 3;
  }

  .collapse-toggle {
    display: inline-flex;
    grid-row: 1;
    grid-column: 3;
    min-height: 2.8rem;
    padding-inline: 0.5rem;
    white-space: nowrap;
    color: var(--muted);
  }

  .toolbar.collapsed .history-group,
  .toolbar.collapsed .utility-group {
    display: none;
  }

  /* One row for 填滿／標記（／移動）, so the sticky bar stays short on large boards. */
  .modes {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
  }

  /* Three modes plus the toggle must fit a 320px screen without overlapping. */
  .mode {
    min-width: 0;
    min-height: 2.8rem;
    padding-inline: 0.25rem;
    white-space: nowrap;
  }

  .history-group,
  .utility-group {
    min-width: 0;
  }

  .utility-group {
    grid-column: 2 / -1;
  }

  .history,
  .utilities {
    display: flex;
  }

  .utilities {
    justify-content: flex-end;
  }

  .count {
    display: none;
  }
}
</style>
