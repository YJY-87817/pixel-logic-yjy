<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { getColumn } from '@/algorithms/clueGenerator'
import { isLineSatisfied } from '@/algorithms/hints'
import type { CellAction, CellState, Clues, InputMode } from '@/types/game'
import ColumnClues from './ColumnClues.vue'
import PuzzleCell from './PuzzleCell.vue'
import RowClues from './RowClues.vue'

const props = withDefaults(
  defineProps<{
    board: readonly (readonly CellState[])[]
    /** Cells revealed by a hint; defaults to none. */
    hinted?: readonly (readonly boolean[])[]
    /** Cells of solved lines, which can no longer change. */
    locked?: readonly (readonly boolean[])[]
    /** Play the completion animation. */
    celebrate?: boolean
    /** Cells known to be empty (solution steps); shown with a small dot. */
    knownEmpty?: readonly (readonly boolean[])[]
    clues: Clues
    cursor: { row: number; col: number }
    mode: InputMode
    disabled: boolean
    /** "Move" mode: touches scroll the board instead of painting. */
    panning?: boolean
    /** Dim clues of lines that match; off in the editor, where every line matches. */
    dimSatisfied?: boolean
  }>(),
  { dimSatisfied: true },
)

const emit = defineEmits<{
  /** Keyboard action on the cursor cell. */
  action: [row: number, col: number, action: CellAction]
  /** Pointer pressed on a cell: begins a drag stroke. */
  strokeStart: [row: number, col: number, action: CellAction]
  /** Pointer moved onto another cell during a drag. */
  strokeMove: [row: number, col: number]
  strokeEnd: []
  move: [dRow: number, dCol: number]
  /** A cell received focus (e.g. by a screen reader); keyboard actions follow it. */
  focusCell: [row: number, col: number]
  toggleMode: []
  /** Whether the board is larger than the screen, so "move" mode is useful. */
  oversized: [value: boolean]
}>()

const gridEl = ref<HTMLElement>()
const scrollEl = ref<HTMLElement>()

/**
 * On touch screens the board needs "move" mode when it is wider than its area or taller
 * than most of the screen: painting blocks touch scrolling on the board.
 */
let lastOversized: boolean | null = null
function measure() {
  const el = scrollEl.value
  if (!el) return
  // Mouse users scroll with the wheel or scrollbar; only touch needs a separate mode.
  const touch = window.matchMedia?.('(any-pointer: coarse)').matches ?? false
  const oversized =
    touch &&
    (el.scrollWidth > el.clientWidth + 1 ||
      el.getBoundingClientRect().height > window.innerHeight * 0.75)
  if (oversized !== lastOversized) {
    lastOversized = oversized
    emit('oversized', oversized)
  }
}

let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
  if (typeof ResizeObserver !== 'undefined' && scrollEl.value) {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(scrollEl.value)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  resizeObserver?.disconnect()
})
const height = computed(() => props.board.length)
const width = computed(() => props.board[0]?.length ?? 0)
/** Lines whose filled cells match their clue; their clues are dimmed. */
const satisfiedRows = computed(() =>
  !props.dimSatisfied
    ? []
    : props.board.map((line, r) => isLineSatisfied(line, props.clues.rows[r]!)),
)
const satisfiedColumns = computed(() =>
  !props.dimSatisfied
    ? []
    : props.clues.columns.map((clue, c) => isLineSatisfied(getColumn(props.board, c), clue)),
)

const maxRowClues = computed(() => Math.max(1, ...props.clues.rows.map((l) => l.length)))

/**
 * Cell size: as large as fits next to the row clues, between 16px and 40px.
 * Below 16px the board scrolls inside its own area instead of the page.
 */
const boardStyle = computed(() => ({
  '--cols': width.value,
  '--rows': height.value,
  '--cell': `clamp(16px, calc((min(100vw, 860px) - 2rem) / ${width.value + maxRowClues.value * 0.75 + 0.5}), 40px)`,
  '--clue-font': 'max(11px, calc(var(--cell) * 0.5))',
}))

function cellFromElement(
  target: EventTarget | Element | null,
): { row: number; col: number } | null {
  const el = (target as HTMLElement | null)?.closest?.<HTMLElement>('[data-row]')
  if (!el || !gridEl.value?.contains(el)) return null
  return { row: Number(el.dataset.row), col: Number(el.dataset.col) }
}

let activePointer: number | null = null
// Some environments (older engines, test DOMs) leave pointerId undefined.
const pointerIdOf = (event: PointerEvent) => event.pointerId ?? 0

/**
 * Mouse and touch share one path. Primary button / touch uses the toolbar mode,
 * the right button always marks. Holding and dragging paints along a row or column.
 */
function onPointerDown(event: PointerEvent) {
  if (props.disabled || props.panning || activePointer !== null) return
  if (event.button !== 0 && event.button !== 2) return
  const cell = cellFromElement(event.target)
  if (!cell) return
  // Keep focus on the pressed cell for keyboard use, without the browser's own handling.
  event.preventDefault()
  ;(event.target as HTMLElement).closest<HTMLElement>('[data-row]')?.focus({ preventScroll: true })
  activePointer = pointerIdOf(event)
  emit('strokeStart', cell.row, cell.col, event.button === 2 ? 'mark' : props.mode)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerEnd)
  window.addEventListener('pointercancel', onPointerEnd)
}

function onPointerMove(event: PointerEvent) {
  if (pointerIdOf(event) !== activePointer) return
  // Touch pointers stay targeted at the first element, so look up what is under the finger.
  const under = document.elementFromPoint?.(event.clientX, event.clientY) ?? event.target
  const cell = cellFromElement(under)
  if (cell) emit('strokeMove', cell.row, cell.col)
}

function onPointerEnd(event: PointerEvent) {
  if (pointerIdOf(event) !== activePointer) return
  stopListening()
  emit('strokeEnd')
}

function stopListening() {
  activePointer = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerEnd)
  window.removeEventListener('pointercancel', onPointerEnd)
}

onBeforeUnmount(stopListening)

function onFocusIn(event: FocusEvent) {
  const cell = cellFromElement(event.target)
  if (cell && (cell.row !== props.cursor.row || cell.col !== props.cursor.col)) {
    emit('focusCell', cell.row, cell.col)
  }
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
  <div ref="scrollEl" class="board-scroll">
    <div class="board" :style="boardStyle">
      <div class="corner" aria-hidden="true"></div>
      <ColumnClues :clues="clues.columns" :active-col="cursor.col" :satisfied="satisfiedColumns" />
      <RowClues :clues="clues.rows" :active-row="cursor.row" :satisfied="satisfiedRows" />
      <div
        ref="gridEl"
        class="cells"
        :class="{ panning, celebrate }"
        role="grid"
        :aria-label="`${width} × ${height} 棋盤`"
        :aria-disabled="disabled || undefined"
        @pointerdown="onPointerDown"
        @contextmenu.prevent
        @keydown="onKeydown"
        @focusin="onFocusIn"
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
            :hinted="hinted?.[r]?.[c] ?? false"
            :locked="locked?.[r]?.[c] ?? false"
            :style="{ '--i': r + c }"
            :known-empty="knownEmpty?.[r]?.[c] ?? false"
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

.cells.panning {
  touch-action: pan-x pan-y;
  cursor: grab;
}

.cells {
  display: grid;
  /* Dragging on the board paints cells instead of scrolling or zooming the page. */
  touch-action: none;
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

/* Completion: a diagonal wave over the picture. */
.celebrate :deep(.cell.filled) {
  animation: reveal 520ms ease-out both;
  animation-delay: calc(var(--i) * 22ms);
}

@keyframes reveal {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.18);
    filter: brightness(1.35);
  }
  100% {
    transform: scale(1);
  }
}
</style>
