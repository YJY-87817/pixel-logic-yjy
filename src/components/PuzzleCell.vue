<script setup lang="ts">
import { computed } from 'vue'
import type { CellState } from '@/types/game'

const props = defineProps<{
  state: CellState
  row: number
  col: number
  isCursor: boolean
  /** Draw a thick separator after this cell (every 5 cells). */
  thickRight: boolean
  thickBottom: boolean
  disabled: boolean
  hinted: boolean
  knownEmpty?: boolean
  locked?: boolean
}>()

const stateLabel: Record<CellState, string> = {
  unknown: '未判定',
  filled: '填滿',
  marked: '標記空白',
}

const label = computed(
  () =>
    `第 ${props.row + 1} 列第 ${props.col + 1} 欄：${stateLabel[props.state]}` +
    (props.knownEmpty ? '（確定空白）' : '') +
    (props.hinted ? '（提示）' : '') +
    (props.locked ? '（已鎖定）' : ''),
)
</script>

<template>
  <button
    type="button"
    role="gridcell"
    class="cell"
    :class="[
      state,
      {
        'thick-right': thickRight,
        'thick-bottom': thickBottom,
        'known-empty': knownEmpty,
        locked,
      },
    ]"
    :data-row="row"
    :data-col="col"
    :tabindex="isCursor ? 0 : -1"
    :aria-label="label"
    :aria-disabled="disabled || locked || undefined"
  >
    <span v-if="state === 'marked'" class="mark" aria-hidden="true">×</span>
    <span v-if="hinted" class="hint-dot" aria-hidden="true"></span>
  </button>
</template>

<style scoped>
.cell {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--cell);
  height: var(--cell);
  padding: 0;
  border: 0;
  background: var(--cell-bg);
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.cell:not(.filled, .locked):hover {
  background: var(--cell-hover);
}

.cell.filled {
  background: var(--cell-filled);
  animation: pop 140ms ease-out;
}

@keyframes pop {
  from {
    transform: scale(0.82);
  }
  to {
    transform: scale(1);
  }
}

/* A small inner square keeps filled cells distinguishable without relying on color. */
.cell.filled::after {
  content: '';
  width: 30%;
  height: 30%;
  border-radius: 2px;
  background: var(--cell-bg);
  opacity: 0.18;
}

.known-empty::after {
  content: '';
  width: 22%;
  height: 22%;
  border-radius: 50%;
  background: var(--muted);
  opacity: 0.7;
}

.locked .mark {
  opacity: 0.45;
}

.mark {
  color: var(--cell-mark);
  font-size: calc(var(--cell) * 0.7);
  font-weight: 700;
  line-height: 1;
}

.hint-dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: max(4px, calc(var(--cell) * 0.22));
  height: max(4px, calc(var(--cell) * 0.22));
  border: 1px solid var(--cell-bg);
  border-radius: 50%;
  background: var(--accent);
}

.thick-right {
  box-shadow: inset -2px 0 0 var(--line-strong);
}

.thick-bottom {
  box-shadow: inset 0 -2px 0 var(--line-strong);
}

.thick-right.thick-bottom {
  box-shadow:
    inset -2px 0 0 var(--line-strong),
    inset 0 -2px 0 var(--line-strong);
}

.cell:focus-visible {
  position: relative;
  z-index: 1;
  outline-offset: -3px;
}

.cell[aria-disabled='true'] {
  cursor: default;
}
</style>
