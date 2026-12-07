<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { CellAction, CellState, Clues, InputMode } from '@/types/game'
import ColumnClues from './ColumnClues.vue'
import PuzzleCell from './PuzzleCell.vue'
import RowClues from './RowClues.vue'

const props = defineProps<{
  board: readonly (readonly CellState[])[]
  clues: Clues
  cursor: { row: number; col: number }
  mode: InputMode
  disabled: boolean
}>()

const emit = defineEmits<{
  action: [row: number, col: number, action: CellAction]
  cursor: [row: number, col: number]
  move: [dRow: number, dCol: number]
  toggleMode: []
}>()

const gridEl = ref<HTMLElement>()
const height = computed(() => props.board.length)
const width = computed(() => props.board[0]?.length ?? 0)
const maxRowClues = computed(() => Math.max(1, ...props.clues.rows.map((l) => l.length)))

/**
 * Cell size: as large as fits next to the row clues, between 16px and 40px.
 * Below 16px the board scrolls inside its own area instead of the page.
 */
const boardStyle = computed(() => ({
  '--cols': width.value,
  '--rows': height.value,
  '--cell': `clamp(16px, calc((min(100vw, 760px) - 2rem) / ${width.value + maxRowClues.value * 0.75 + 0.5}), 40px)`,
  '--clue-font': 'max(11px, calc(var(--cell) * 0.5))',
}))

function cellFromEvent(event: Event): { row: number; col: number } | null {
  const el = (event.target as HTMLElement).closest<HTMLElement>('[data-row]')
  if (!el) return null
  return { row: Number(el.dataset.row), col: Number(el.dataset.col) }
}

/** Left click and touch tap: the toolbar's current mode. */
function onClick(event: MouseEvent) {
  const cell = cellFromEvent(event)
  if (!cell || props.disabled) return
  emit('cursor', cell.row, cell.col)
  emit('action', cell.row, cell.col, props.mode)
}

/** Right click: always mark, without the browser menu. */
function onContextMenu(event: MouseEvent) {
  event.preventDefault()
  const cell = cellFromEvent(event)
  if (!cell || props.disabled) return
  emit('cursor', cell.row, cell.col)
  emit('action', cell.row, cell.col, 'mark')
}

const moves: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
}

function onKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const move = moves[event.key]
  if (move) {
    event.preventDefault()
    emit('move', move[0], move[1])
    void focusCursor()
    return
  }
  const key = event.key.toLowerCase()
  let action: CellAction | null = null
  if (event.key === ' ' || event.key === 'Enter') action = 'fill'
  else if (key === 'x') action = 'mark'
  else if (key === 'm') {
    event.preventDefault()
    emit('toggleMode')
    return
  }
  if (!action) return
  // Prevent the button's own click, which would apply the current mode a second time.
  event.preventDefault()
  if (!props.disabled) emit('action', props.cursor.row, props.cursor.col, action)
}

async function focusCursor() {
  await nextTick()
  gridEl.value
    ?.querySelector<HTMLElement>(`[data-row="${props.cursor.row}"][data-col="${props.cursor.col}"]`)
    ?.focus()
}
</script>

<template>
  <div class="board-scroll">
    <div class="board" :style="boardStyle">
      <div class="corner" aria-hidden="true"></div>
      <ColumnClues :clues="clues.columns" :active-col="cursor.col" />
      <RowClues :clues="clues.rows" :active-row="cursor.row" />
      <div
        ref="gridEl"
        class="cells"
        role="grid"
        :aria-label="`${width} × ${height} 棋盤`"
        :aria-disabled="disabled || undefined"
        @click="onClick"
        @contextmenu="onContextMenu"
        @keydown="onKeydown"
      >
        <div v-for="(line, r) in board" :key="r" role="row" class="cell-row">
          <PuzzleCell
            v-for="(state, c) in line"
            :key="c"
            :state="state"
            :row="r"
            :col="c"
            :is-cursor="cursor.row === r && cursor.col === c"
            :thick-right="(c + 1) % 5 === 0 && c !== width - 1"
            :thick-bottom="(r + 1) % 5 === 0 && r !== height - 1"
            :disabled="disabled"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board-scroll {
  max-width: 100%;
  overflow-x: auto;
  padding: 0.25rem;
}

.board {
  display: grid;
  grid-template-columns: auto auto;
  grid-template-rows: auto auto;
  width: max-content;
  margin-inline: auto;
}

.cells {
  display: grid;
  grid-template-rows: repeat(var(--rows), var(--cell));
  gap: 1px;
  padding: 1px;
  border: 1px solid var(--line-strong);
  background: var(--line);
}

.cell-row {
  display: grid;
  grid-template-columns: repeat(var(--cols), var(--cell));
  gap: 1px;
}
</style>
