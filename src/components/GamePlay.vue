<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { formatDuration } from '@/composables/useGameTimer'
import { useNonogram } from '@/composables/useNonogram'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { useSound } from '@/composables/useSound'
import type { CellAction, PuzzleDefinition } from '@/types/game'
import GameBoard from './GameBoard.vue'
import GameResult from './GameResult.vue'
import GameToolbar from './GameToolbar.vue'
import ThemeToggle from './ThemeToggle.vue'

export interface CompletionOutcome {
  isNewBest: boolean
  bestSeconds?: number
  /** Extra line for the result, e.g. a daily streak. */
  note?: string
}

const props = withDefaults(
  defineProps<{
    puzzle: PuzzleDefinition
    /** Heading while playing; it must not give the picture away. */
    label: string
    /** Reveal `puzzle.title` as the heading and in the result once solved. */
    revealTitle: boolean
    meta: string
    back: { to: RouteLocationRaw; text: string; label: string }
    /** Record the result; called once when the puzzle is solved. */
    complete: (result: { elapsedSeconds: number; hintsUsed: number }) => CompletionOutcome
    next?: { to: RouteLocationRaw; text: string }
    /** Seconds allowed; the timer counts down and the game is lost when it reaches zero. */
    timeLimit?: number
    /** Called once when the time limit runs out. */
    timeout?: () => void
    /** Offer hints (off in timed games). */
    allowHints?: boolean
    /** Keep unfinished games in storage (off in timed games). */
    autosave?: boolean
    /** Offer "play again" on the result (off in timed games, where a replay is not fair). */
    allowRestart?: boolean
    /** Solution steps page for this puzzle; asks before spoiling an unfinished game. */
    solve?: RouteLocationRaw
    /** Removes other saved games with this id prefix, keeping one per kind. */
    replaceSavesWithPrefix?: string
  }>(),
  { allowHints: true, autosave: true, allowRestart: true },
)

const { settings } = useSettings()
const progress = useProgress()
const outcome = ref<CompletionOutcome | null>(null)
const sound = useSound()
/** "Move" mode for boards larger than the screen; any paint tool turns it off. */
const canPan = ref(false)
const panning = ref(false)

function setOversized(value: boolean) {
  canPan.value = value
  if (!value) panning.value = false
}

function setMode(mode: CellAction) {
  panning.value = false
  game.setMode(mode)
}

/** The M key: switching the paint tool also leaves "move" mode, like the toolbar does. */
function toggleMode() {
  panning.value = false
  game.toggleMode()
}

const saved = props.autosave ? progress.loadProgress(props.puzzle) : null
// The win rule is fixed for a game: a saved game keeps the rule it started with, and a
// settings change only affects new games.
const requireMarkingEmptyCells = saved
  ? saved.requireMarkingEmptyCells
  : settings.value.requireMarkingEmptyCells
const game = useNonogram(props.puzzle, {
  requireMarkingEmptyCells,
  initialBoard: saved?.board,
  initialElapsedSeconds: saved?.elapsedSeconds,
  initialHintsUsed: saved?.hintsUsed,
  autoStart: props.timeLimit !== undefined,
  onChange: () => save(),
  onComplete: (result) => {
    sound.play('complete')
    outcome.value = props.complete(result)
  },
})

function save() {
  if (!props.autosave || game.finished.value) return
  progress.saveProgress(
    props.puzzle.id,
    game.board.value,
    game.elapsedSeconds.value,
    game.hintsUsed.value,
    { replacePrefix: props.replaceSavesWithPrefix, requireMarkingEmptyCells },
  )
}

/** Undo, redo and hint work anywhere on the page, not only on the board. */
function onKeydown(event: KeyboardEvent) {
  if (event.altKey) return
  const target = event.target
  if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]')) {
    return
  }
  const key = event.key.toLowerCase()
  const command = event.ctrlKey || event.metaKey
  if (command && key === 'z') {
    event.preventDefault()
    if (event.shiftKey) game.redo()
    else game.undo()
  } else if (command && key === 'y') {
    event.preventDefault()
    game.redo()
  } else if (!command && !event.shiftKey && key === 'h' && props.allowHints) {
    event.preventDefault()
    hint()
  }
}

/**
 * The timer pauses while the page is hidden (another tab or app), so time away is not
 * counted; it resumes when the player comes back. The elapsed time is saved on hide.
 */
let pausedByHide = false
function onVisibilityChange() {
  if (document.visibilityState === 'hidden') {
    pausedByHide = game.pauseTimer()
    save()
  } else if (pausedByHide) {
    pausedByHide = false
    game.resumeTimer()
  }
}

onMounted(() => {
  window.addEventListener('pagehide', save)
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('pagehide', save)
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  save()
})

/** Seconds left in a timed game. */
const remaining = computed(() =>
  props.timeLimit === undefined
    ? undefined
    : Math.max(0, props.timeLimit - game.elapsedSeconds.value),
)
watch(remaining, (left) => {
  if (left === 0 && !game.finished.value) {
    game.lock()
    sound.play('timeout')
    props.timeout?.()
  }
})

/** Inputs with a sound: the domain actions stay the same for every input. */
function startStroke(row: number, col: number, action: CellAction) {
  if (game.finished.value) return
  sound.play(action === 'fill' ? 'fill' : 'mark')
  game.startStroke(row, col, action)
}

function applyAction(row: number, col: number, action: CellAction) {
  if (game.finished.value) return
  sound.play(action === 'fill' ? 'fill' : 'mark')
  game.applyAction(row, col, action)
}

function hint() {
  if (game.hint()) sound.play('hint')
}

function restart() {
  outcome.value = null
  game.reset()
}

const heading = computed(() =>
  game.completed.value && props.revealTitle ? props.puzzle.title : props.label,
)
</script>

<template>
  <div class="game-page">
    <header class="game-header">
      <RouterLink class="btn" :to="back.to" :aria-label="back.label">
        <span aria-hidden="true">←</span><span class="back-text">{{ back.text }}</span>
      </RouterLink>
      <h1>{{ heading }}</h1>
      <div class="header-end">
        <span
          v-if="remaining !== undefined"
          class="timer countdown"
          :class="{ urgent: remaining <= 10 }"
          aria-label="剩餘時間"
        >
          ⏱ {{ formatDuration(remaining) }}
        </span>
        <span v-else-if="settings.showTimer" class="timer" aria-label="經過時間">
          {{ formatDuration(game.elapsedSeconds.value) }}
        </span>
        <ThemeToggle />
      </div>
    </header>

    <main class="game-main">
      <p class="meta">
        {{ meta }}
        <template v-if="requireMarkingEmptyCells"> · 需標記空白格</template>
      </p>

      <GameBoard
        :board="game.board.value"
        :hinted="game.hinted.value"
        :clues="game.clues"
        :cursor="game.cursor.value"
        :mode="game.mode.value"
        :disabled="game.finished.value"
        :panning="panning"
        @oversized="setOversized"
        :celebrate="game.completed.value"
        @action="applyAction"
        @stroke-start="startStroke"
        @stroke-move="game.continueStroke"
        @stroke-end="game.endStroke"
        @move="game.moveCursor"
        @focus-cell="game.setCursor"
        @toggle-mode="toggleMode"
      />

      <div aria-live="polite">
        <section v-if="game.locked.value" class="timeout" aria-labelledby="timeout-title">
          <h2 id="timeout-title">⏱ 時間到</h2>
          <p>這題沒能在時限內完成。</p>
          <div class="actions">
            <RouterLink v-if="next" class="btn btn-primary" :to="next.to">{{
              next.text
            }}</RouterLink>
            <RouterLink class="btn" :to="back.to">{{ back.text }}</RouterLink>
          </div>
        </section>
        <GameResult
          v-if="game.completed.value"
          :title="revealTitle ? puzzle.title : undefined"
          :elapsed-seconds="game.elapsedSeconds.value"
          :best-seconds="outcome?.bestSeconds"
          :is-new-best="outcome?.isNewBest ?? false"
          :hints-used="game.hintsUsed.value"
          :note="outcome?.note"
          :allow-restart="allowRestart"
          :solve="solve"
          :next="next"
          :back="back"
          @restart="restart"
        />
      </div>

      <GameToolbar
        v-if="!game.finished.value"
        :allow-hints="allowHints"
        :mode="game.mode.value"
        :can-undo="game.canUndo.value"
        :can-redo="game.canRedo.value"
        :hints-used="game.hintsUsed.value"
        :can-pan="canPan"
        :panning="panning"
        @set-mode="setMode"
        @toggle-pan="panning = !panning"
        @undo="game.undo"
        @redo="game.redo"
        @hint="hint"
        @reset="game.reset"
      />

      <p class="hint">
        滑鼠：左鍵依目前模式、右鍵標記，可按住拖曳。觸控：用「填滿／標記」切換，可拖曳；棋盤太大時用「移動」捲動。<br />
        鍵盤：方向鍵移動、Space／Enter 填滿、X 標記、M 切換模式{{
          allowHints ? '、H 提示' : ''
        }}、Ctrl／⌘+Z 復原、Ctrl／⌘+Y 重做。{{
          autosave ? '進度會自動保存。' : '離開頁面不會保存進度。'
        }}
        <template v-if="solve && !game.finished.value">
          <br /><RouterLink :to="solve">卡關了？看解題步驟</RouterLink>
        </template>
      </p>
    </main>
  </div>
</template>

<style scoped>
.game-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 0.75rem 0.5rem 2rem;
}

.game-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.5rem;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-end {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.timer {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.countdown.urgent {
  color: var(--danger);
}

.timeout {
  padding: 1rem 1.25rem;
  border: 2px solid var(--danger);
  border-radius: 0.75rem;
  background: var(--surface);
  text-align: center;
}

.timeout h2 {
  margin: 0;
  color: var(--danger);
  font-size: 1.4rem;
}

.timeout p {
  margin: 0.4rem 0 0.8rem;
}

.timeout .actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.game-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-top: 0.75rem;
}

.meta {
  margin: 0;
  color: var(--muted);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
  text-align: center;
}

@media (max-width: 480px) {
  .back-text {
    display: none;
  }
}
</style>
