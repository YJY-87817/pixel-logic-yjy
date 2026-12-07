<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { dateKey } from '@/algorithms/daily'
import { findStartPuzzle } from '@/algorithms/progression'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useAchievements } from '@/composables/useAchievements'
import { useInstallPrompt } from '@/pwa'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'

const { records, continuePuzzleId, completedCount, daily, dailyStreaks } = useProgress()

const { achievements, unlockedCount } = useAchievements()
const { canInstall, install } = useInstallPrompt()
const today = dateKey()
const dailyDone = computed(() => daily.value[today] !== undefined)
const streak = computed(() => dailyStreaks(today))

const startId = computed(() => findStartPuzzle(puzzles, records.value)?.id)
const continueNumber = computed(() => puzzles.findIndex((p) => p.id === continuePuzzleId.value) + 1)
</script>

<template>
  <div class="home">
    <header class="home-header">
      <ThemeToggle />
    </header>
    <main>
      <h1>Pixel Logic</h1>
      <p class="tagline">依照列與欄的數字提示，填出隱藏的圖案。</p>

      <nav class="menu" aria-label="主選單">
        <RouterLink
          v-if="continuePuzzleId"
          class="btn btn-primary"
          :to="{ name: 'game', params: { id: continuePuzzleId } }"
        >
          繼續遊戲（關卡 {{ continueNumber }}）
        </RouterLink>
        <RouterLink
          v-if="startId"
          class="btn"
          :class="{ 'btn-primary': !continuePuzzleId }"
          :to="{ name: 'game', params: { id: startId } }"
        >
          開始遊戲
        </RouterLink>
        <RouterLink class="btn" :to="{ name: 'daily' }">
          每日挑戰<span v-if="dailyDone" class="done-mark">（今天已完成 ✓）</span>
        </RouterLink>
        <RouterLink class="btn" :to="{ name: 'levels' }">關卡選擇</RouterLink>
        <RouterLink class="btn" :to="{ name: 'random' }">隨機題目</RouterLink>
        <RouterLink class="btn" :to="{ name: 'challenge' }">挑戰模式</RouterLink>
        <RouterLink class="btn" :to="{ name: 'editor-list' }">關卡編輯器</RouterLink>
        <RouterLink class="btn" :to="{ name: 'achievements' }">
          成就（{{ unlockedCount }} / {{ achievements.length }}）
        </RouterLink>
        <RouterLink class="btn" :to="{ name: 'settings' }">設定</RouterLink>
        <button v-if="canInstall" type="button" class="btn" @click="install">
          <span aria-hidden="true">⬇</span> 安裝 App（可離線遊玩）
        </button>
      </nav>

      <p class="summary">
        已完成 {{ completedCount }} / {{ puzzles.length }} 關 · 每日挑戰連續 {{ streak.current }} 天
        <template v-if="streak.best > streak.current">（最長 {{ streak.best }} 天）</template>
      </p>
    </main>
  </div>
</template>

<style scoped>
.home {
  max-width: 480px;
  margin: 0 auto;
  padding: 0.75rem 1rem 2rem;
}

.home-header {
  display: flex;
  justify-content: flex-end;
}

h1 {
  margin: 2rem 0 0;
  font-size: 2.4rem;
  text-align: center;
}

.tagline {
  margin: 0.25rem 0 2rem;
  color: var(--muted);
  text-align: center;
}

.menu {
  display: grid;
  gap: 0.75rem;
}

.menu .btn {
  min-height: 3rem;
  font-size: 1.05rem;
}

.done-mark {
  margin-left: 0.25rem;
  color: var(--success);
  font-size: 0.9em;
}

.btn-primary .done-mark {
  color: inherit;
}

.summary {
  margin-top: 1.5rem;
  color: var(--muted);
  text-align: center;
}
</style>
