<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, type RouteLocationRaw } from 'vue-router'
import { generateClues } from '@/algorithms/clueGenerator'
import { dailyPuzzle } from '@/algorithms/daily'
import { generateRandomPuzzle, RANDOM_SIZES } from '@/algorithms/puzzleGenerator'
import { describeStep, explainSolution, knowledgeAfter } from '@/algorithms/solutionSteps'
import GameBoard from '@/components/GameBoard.vue'
import MessagePage from '@/components/MessagePage.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useCustomPuzzles } from '@/composables/useCustomPuzzles'
import { useProgress } from '@/composables/useProgress'
import { getPuzzleById } from '@/data/puzzles'
import type { CellState, PuzzleDefinition } from '@/types/game'

const props = defineProps<{ source: string; id: string }>()
const route = useRoute()
const progress = useProgress()
const custom = useCustomPuzzles()

interface Resolved {
  puzzle: PuzzleDefinition
  back: RouteLocationRaw
  /** Already solved by the player, or their own puzzle: no spoiler warning needed. */
  safe: boolean
}

function resolve(): Resolved | null {
  switch (props.source) {
    case 'builtin': {
      const puzzle = getPuzzleById(props.id)
      return puzzle
        ? {
            puzzle,
            back: { name: 'game', params: { id: puzzle.id } },
            safe: progress.records.value[puzzle.id] !== undefined,
          }
        : null
    }
    case 'custom': {
      const puzzle = custom.toDefinition(props.id)
      return puzzle
        ? { puzzle, back: { name: 'editor', params: { id: props.id } }, safe: true }
        : null
    }
    case 'random': {
      const match = /^(\d+)-(\d+)$/.exec(props.id)
      const size = Number(match?.[1])
      const seed = Number(match?.[2])
      if (!match || !(RANDOM_SIZES as readonly number[]).includes(size) || seed > 0xffffffff)
        return null
      return {
        puzzle: generateRandomPuzzle({ size, seed }),
        back: { name: 'random-play', params: { size, seed } },
        safe: false,
      }
    }
    case 'daily': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(props.id)) return null
      return {
        puzzle: dailyPuzzle(props.id),
        back: { name: 'daily' },
        safe: progress.daily.value[props.id] !== undefined,
      }
    }
    default:
      return null
  }
}

const resolved = resolve()
// Coming from a finished game's result screen counts as already solved.
const confirmed = ref(!!resolved?.safe || route.query.done === '1')

const steps = resolved
  ? explainSolution(generateClues(resolved.puzzle.solution), resolved.puzzle.solution)
  : []
const clues = resolved ? generateClues(resolved.puzzle.solution) : { rows: [], columns: [] }
const width = resolved?.puzzle.width ?? 0
const height = resolved?.puzzle.height ?? 0

/** Number of steps applied (0 = blank board). */
const position = ref(0)
const playing = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const known = computed(() => knowledgeAfter(steps, position.value, width, height))
const board = computed(() =>
  known.value.map((row) => row.map((v): CellState => (v === true ? 'filled' : 'unknown'))),
)
const knownEmpty = computed(() => known.value.map((row) => row.map((v) => v === false)))
const current = computed(() => (position.value > 0 ? steps[position.value - 1] : undefined))
/** Cells changed by the current step, shown with the hint marker. */
const changed = computed(() => {
  const flags = Array.from({ length: height }, () => Array<boolean>(width).fill(false))
  for (const cell of current.value?.cells ?? []) flags[cell.row]![cell.col] = true
  return flags
})
/** Highlight the line the current step used. */
const highlight = computed(() => {
  const step = current.value
  if (step?.kind !== 'line') return { row: -1, col: -1 }
  return step.axis === 'row' ? { row: step.index, col: -1 } : { row: -1, col: step.index }
})
const description = computed(() =>
  current.value
    ? describeStep(current.value)
    : `共 ${steps.length} 步。按「下一步」或「自動播放」開始。`,
)

function go(to: number) {
  position.value = Math.min(Math.max(to, 0), steps.length)
}

function stop() {
  playing.value = false
  clearInterval(timer)
}

function togglePlay() {
  if (playing.value) return stop()
  if (position.value >= steps.length) position.value = 0
  playing.value = true
  timer = setInterval(() => {
    if (position.value >= steps.length) stop()
    else position.value += 1
  }, 700)
}

watch(position, (value) => {
  if (value >= steps.length && playing.value) stop()
})

function onKeydown(event: KeyboardEvent) {
  if (!confirmed.value || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowRight') go(position.value + 1)
  else if (event.key === 'ArrowLeft') go(position.value - 1)
  else if (event.key === 'Home') go(0)
  else if (event.key === 'End') go(steps.length)
  else return
  event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  stop()
})
</script>

<template>
  <MessagePage v-if="!resolved" title="找不到題目" :to="{ name: 'home' }" link-text="回首頁">
    無法顯示這個題目的解法。
  </MessagePage>

  <div v-else-if="!confirmed" class="message-gate">
    <h1>看解法？</h1>
    <p>你還沒完成這個題目。解題步驟會顯示完整答案，看了就沒有驚喜了。</p>
    <div class="actions">
      <button type="button" class="btn btn-primary" @click="confirmed = true">我要看解法</button>
      <RouterLink class="btn" :to="resolved.back">回到題目</RouterLink>
    </div>
  </div>

  <div v-else class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="resolved.back" aria-label="返回題目">
        <span aria-hidden="true">←</span><span class="back-text">返回</span>
      </RouterLink>
      <h1>解題步驟</h1>
      <ThemeToggle />
    </header>

    <main class="solve-main">
      <p class="meta">{{ width }} × {{ height }} · 步驟 {{ position }} / {{ steps.length }}</p>

      <GameBoard
        :board="board"
        :hinted="changed"
        :known-empty="knownEmpty"
        :clues="clues"
        :cursor="highlight"
        mode="fill"
        disabled
        :dim-satisfied="false"
      />

      <p class="description" aria-live="polite">{{ description }}</p>

      <div class="controls" role="group" aria-label="播放控制">
        <button
          type="button"
          class="btn icon"
          aria-label="回到開始"
          :disabled="position === 0"
          @click="go(0)"
        >
          ⏮
        </button>
        <button type="button" class="btn" :disabled="position === 0" @click="go(position - 1)">
          ◀ 上一步
        </button>
        <button type="button" class="btn btn-primary" @click="togglePlay">
          {{ playing ? '⏸ 暫停' : '▶ 自動播放' }}
        </button>
        <button
          type="button"
          class="btn"
          :disabled="position >= steps.length"
          @click="go(position + 1)"
        >
          下一步 ▶
        </button>
        <button
          type="button"
          class="btn icon"
          aria-label="跳到最後"
          :disabled="position >= steps.length"
          @click="go(steps.length)"
        >
          ⏭
        </button>
      </div>
      <p class="hint">藍點：這一步推出的格子；灰點：確定空白。鍵盤 ← → 切換步驟。</p>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 0.75rem 0.5rem 2rem;
}

.page-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.5rem;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
}

.solve-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.meta,
.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  text-align: center;
}

.description {
  max-width: 36rem;
  min-height: 3em;
  margin: 0;
  text-align: center;
}

.controls,
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.icon {
  min-width: 2.75rem;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.message-gate {
  max-width: 480px;
  margin: 3rem auto;
  padding: 0 1rem;
  text-align: center;
}

@media (max-width: 480px) {
  .back-text {
    display: none;
  }
}
</style>
