<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { endlessSize, TIME_LIMITS, TIMED_SIZES } from '@/algorithms/challenges'
import { randomSeed } from '@/algorithms/random'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useChallenges } from '@/composables/useChallenges'
import { formatDuration } from '@/composables/useGameTimer'

const router = useRouter()
const challenges = useChallenges()

function startTimed(size: number) {
  void router.push({ name: 'timed', params: { size, seed: randomSeed() } })
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>挑戰模式</h1>
      <ThemeToggle />
    </header>
    <main>
      <section class="panel" aria-labelledby="endless-title">
        <h2 id="endless-title">♾ 無盡模式</h2>
        <p class="muted">隨機題一題接一題，尺寸依 5、10、15 循環。沒有失敗，看你能連續解幾題。</p>
        <p>
          最多連續 <strong>{{ challenges.endless.value.best }}</strong> 題
          <template v-if="challenges.endless.value.seed !== null">
            · 目前這一輪已解 {{ challenges.endless.value.solved }} 題（下一題
            {{ endlessSize(challenges.endless.value.solved) }} ×
            {{ endlessSize(challenges.endless.value.solved) }}）
          </template>
        </p>
        <div class="actions">
          <RouterLink class="btn btn-primary" :to="{ name: 'endless' }">
            {{ challenges.endless.value.seed !== null ? '繼續這一輪' : '開始' }}
          </RouterLink>
          <button
            v-if="challenges.endless.value.seed !== null"
            type="button"
            class="btn"
            @click="challenges.endRun()"
          >
            結束這一輪
          </button>
        </div>
      </section>

      <section class="panel" aria-labelledby="timed-title">
        <h2 id="timed-title">⏱ 限時模式</h2>
        <p class="muted">
          在時間內解開隨機題。時間到就失敗；限時模式不能使用提示，離開頁面視為放棄。
        </p>
        <ul class="sizes">
          <li v-for="size in TIMED_SIZES" :key="size" class="size-card">
            <h3>{{ size }} × {{ size }}</h3>
            <p class="muted">
              限時 {{ formatDuration(TIME_LIMITS[size]!) }} · 成功
              {{ challenges.stats(size).successes }} / {{ challenges.stats(size).attempts }}
              <template v-if="challenges.stats(size).bestSeconds !== undefined">
                · 最佳 {{ formatDuration(challenges.stats(size).bestSeconds!) }}
              </template>
            </p>
            <button type="button" class="btn btn-primary" @click="startTimed(size)">挑戰</button>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 880px;
  margin: 0 auto;
  padding: 1rem 1rem 2.5rem;
}

.page-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
}

.panel {
  margin-top: 0.9rem;
  padding: 1.1rem 1.25rem 1.25rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

h2 {
  margin: 0 0 0.6rem;
  font-size: 1.12rem;
}

h3 {
  margin: 0;
  font-size: 1.02rem;
}

.muted {
  color: var(--muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.sizes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.size-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: 0.9rem;
  background: var(--surface-soft);
}

.size-card p {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .panel {
    padding: 0.9rem;
  }

  .sizes {
    grid-template-columns: 1fr;
  }
}
</style>
