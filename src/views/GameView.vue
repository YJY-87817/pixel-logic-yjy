<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import GameBoard from '@/components/GameBoard.vue'
import GameResult from '@/components/GameResult.vue'
import GameToolbar from '@/components/GameToolbar.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { formatDuration } from '@/composables/useGameTimer'
import { useNonogram } from '@/composables/useNonogram'
import { getPuzzleById, puzzles } from '@/data/puzzles'

const props = defineProps<{ id: string }>()

// The route view is keyed by path, so the puzzle never changes during this component's life.
const puzzle = getPuzzleById(props.id)
const game = puzzle ? useNonogram(puzzle) : null

const index = puzzles.findIndex((p) => p.id === props.id)
const nextPuzzleId = puzzles[index + 1]?.id

/** The title gives the picture away, so it is shown only after the puzzle is solved. */
const heading = computed(() => {
  if (!puzzle || !game) return '找不到關卡'
  return game.completed.value ? puzzle.title : `關卡 ${index + 1}`
})
</script>

<template>
  <div class="game-page">
    <header class="game-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">返回</span>
      </RouterLink>
      <h1>{{ heading }}</h1>
      <div class="header-end">
        <span v-if="game" class="timer" aria-label="經過時間">
          {{ formatDuration(game.elapsedSeconds.value) }}
        </span>
        <ThemeToggle />
      </div>
    </header>

    <main v-if="puzzle && game" class="game-main">
      <p class="meta">{{ puzzle.width }} × {{ puzzle.height }}</p>

      <GameBoard
        :board="game.board.value"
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
          :next-puzzle-id="nextPuzzleId"
          @restart="game.reset"
        />
      </div>

      <GameToolbar
        v-if="!game.completed.value"
        :mode="game.mode.value"
        @set-mode="game.setMode"
        @reset="game.reset"
      />

      <p class="hint">
        滑鼠：左鍵依目前模式、右鍵標記，可按住拖曳。觸控：用「填滿／標記」切換，可拖曳。<br />
        鍵盤：方向鍵移動、Space／Enter 填滿、X 標記、M 切換模式。
      </p>
    </main>

    <main v-else class="game-main">
      <p>找不到這個關卡。</p>
      <RouterLink class="btn btn-primary" :to="{ name: 'home' }">回首頁</RouterLink>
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
