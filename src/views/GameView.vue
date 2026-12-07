<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { findNextPuzzle, isUnlocked, UNLOCK_REQUIREMENT } from '@/algorithms/progression'
import GameBoard from '@/components/GameBoard.vue'
import GameResult from '@/components/GameResult.vue'
import GameToolbar from '@/components/GameToolbar.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { formatDuration } from '@/composables/useGameTimer'
import { useNonogram } from '@/composables/useNonogram'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { getPuzzleById, puzzles } from '@/data/puzzles'
import { DIFFICULTY_LABEL } from '@/data/labels'

const props = defineProps<{ id: string }>()

const { settings } = useSettings()
const progress = useProgress()

// The route view is keyed by path, so the puzzle never changes during this component's life.
const puzzle = getPuzzleById(props.id)
const index = puzzles.findIndex((p) => p.id === props.id)
const locked = puzzle ? !isUnlocked(puzzle, puzzles, progress.records.value) : false
const isNewBest = ref(false)

// The win rule is fixed for this game, so changing the setting never alters a game in play.
const saved = puzzle && !locked ? progress.loadProgress(puzzle) : null
const game =
  puzzle && !locked
    ? useNonogram(puzzle, {
        requireMarkingEmptyCells: settings.value.requireMarkingEmptyCells,
        initialBoard: saved?.board,
        initialElapsedSeconds: saved?.elapsedSeconds,
        initialHintsUsed: saved?.hintsUsed,
        onChange: () => save(),
        onComplete: ({ elapsedSeconds, hintsUsed }) => {
          isNewBest.value = progress.recordCompletion(
            puzzle.id,
            elapsedSeconds,
            hintsUsed,
          ).isNewBest
        },
      })
    : null

function save() {
  if (!puzzle || !game || game.completed.value) return
  progress.saveProgress(
    puzzle.id,
    game.board.value,
    game.elapsedSeconds.value,
    game.hintsUsed.value,
  )
}

/** Undo, redo and hint work anywhere on the page, not only on the board. */
function onKeydown(event: KeyboardEvent) {
  if (!game || event.altKey) return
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
  } else if (!command && !event.shiftKey && key === 'h') {
    event.preventDefault()
    game.hint()
  }
}

/** Keep the elapsed time when the tab is hidden or closed. */
function onVisibilityChange() {
  if (document.visibilityState === 'hidden') save()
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

const nextPuzzleId = computed(() =>
  game?.completed.value ? findNextPuzzle(props.id, puzzles, progress.records.value)?.id : undefined,
)

/** The title gives the picture away, so it is shown only after the puzzle is solved. */
const heading = computed(() => {
  if (!puzzle) return '找不到關卡'
  return game?.completed.value ? puzzle.title : `關卡 ${index + 1}`
})

const unlockHint = computed(() => {
  const required = puzzle && UNLOCK_REQUIREMENT[puzzle.difficulty]
  return required ? `完成任 1 個「${DIFFICULTY_LABEL[required]}」關卡後解鎖。` : ''
})
</script>

<template>
  <div class="game-page">
    <header class="game-header">
      <RouterLink class="btn" :to="{ name: 'levels' }" aria-label="返回關卡選擇">
        <span aria-hidden="true">←</span><span class="back-text">關卡</span>
      </RouterLink>
      <h1>{{ heading }}</h1>
      <div class="header-end">
        <span v-if="game && settings.showTimer" class="timer" aria-label="經過時間">
          {{ formatDuration(game.elapsedSeconds.value) }}
        </span>
        <ThemeToggle />
      </div>
    </header>

    <main v-if="puzzle && game" class="game-main">
      <p class="meta">
        {{ puzzle.width }} × {{ puzzle.height }} · {{ DIFFICULTY_LABEL[puzzle.difficulty] }}
        <template v-if="settings.requireMarkingEmptyCells"> · 需標記空白格</template>
      </p>

      <GameBoard
        :board="game.board.value"
        :hinted="game.hinted.value"
        :clues="game.clues"
        :cursor="game.cursor.value"
        :mode="game.mode.value"
        :disabled="game.completed.value"
        @action="game.applyAction"
        @stroke-start="game.startStroke"
        @stroke-move="game.continueStroke"
        @stroke-end="game.endStroke"
        @move="game.moveCursor"
        @toggle-mode="game.toggleMode"
      />

      <div aria-live="polite">
        <GameResult
          v-if="game.completed.value"
          :title="puzzle.title"
          :elapsed-seconds="game.elapsedSeconds.value"
          :best-seconds="progress.records.value[puzzle.id]?.bestSeconds"
          :is-new-best="isNewBest"
          :hints-used="game.hintsUsed.value"
          :next-puzzle-id="nextPuzzleId"
          @restart="game.reset"
        />
      </div>

      <GameToolbar
        v-if="!game.completed.value"
        :mode="game.mode.value"
        :can-undo="game.canUndo.value"
        :can-redo="game.canRedo.value"
        :hints-used="game.hintsUsed.value"
        @set-mode="game.setMode"
        @undo="game.undo"
        @redo="game.redo"
        @hint="game.hint"
        @reset="game.reset"
      />

      <p class="hint">
        滑鼠：左鍵依目前模式、右鍵標記，可按住拖曳。觸控：用「填滿／標記」切換，可拖曳。<br />
        鍵盤：方向鍵移動、Space／Enter 填滿、X 標記、M 切換模式、H 提示、Ctrl／⌘+Z 復原、Ctrl／⌘+Y
        重做。進度會自動保存。
      </p>
    </main>

    <main v-else-if="puzzle && locked" class="game-main">
      <p><span aria-hidden="true">🔒</span> 這個關卡尚未解鎖。{{ unlockHint }}</p>
      <RouterLink class="btn btn-primary" :to="{ name: 'levels' }">回關卡選擇</RouterLink>
    </main>

    <main v-else class="game-main">
      <p>找不到這個關卡。</p>
      <RouterLink class="btn btn-primary" :to="{ name: 'levels' }">回關卡選擇</RouterLink>
    </main>
  </div>
</template>

<style scoped>
.game-page {
  max-width: 820px;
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
