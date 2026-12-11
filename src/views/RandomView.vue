<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { RANDOM_SIZES, type RandomSize } from '@/algorithms/puzzleGenerator'
import { randomSeed } from '@/algorithms/random'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { formatDuration } from '@/composables/useGameTimer'
import { useProgress } from '@/composables/useProgress'

const router = useRouter()
const { randomStats, findProgressId } = useProgress()

/** Seed of the unfinished random game of a size, if there is one. */
function savedSeed(size: RandomSize): string | null {
  const id = findProgressId(`random-${size}-`)
  return id ? id.slice(`random-${size}-`.length) : null
}

function start(size: RandomSize) {
  void router.push({ name: 'random-play', params: { size, seed: randomSeed() } })
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>隨機題目</h1>
      <ThemeToggle />
    </header>
    <main>
      <p class="intro">每題都是隨機產生、保證只有一個解的新題目。</p>
      <ul class="sizes">
        <li v-for="size in RANDOM_SIZES" :key="size" class="size-card">
          <h2>{{ size }} × {{ size }}</h2>
          <p class="stats">
            已完成 {{ randomStats[size]?.completed ?? 0 }} 題
            <template v-if="randomStats[size]?.bestSeconds !== undefined">
              · 最佳 {{ formatDuration(randomStats[size]!.bestSeconds!) }}
            </template>
          </p>
          <div class="actions">
            <RouterLink
              v-if="savedSeed(size)"
              class="btn btn-primary"
              :to="{ name: 'random-play', params: { size, seed: savedSeed(size) } }"
            >
              繼續
            </RouterLink>
            <button
              type="button"
              class="btn"
              :class="{ 'btn-primary': !savedSeed(size) }"
              @click="start(size)"
            >
              新題目
            </button>
          </div>
        </li>
      </ul>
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

.intro {
  max-width: 38rem;
  margin: 0 auto 1.15rem;
  color: var(--muted);
  text-align: center;
}

.sizes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.85rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.size-card {
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

h2 {
  margin: 0;
  font-size: 1.25rem;
}

.stats {
  margin: 0.35rem 0 0.9rem;
  color: var(--muted);
  font-size: 0.85rem;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.actions .btn {
  flex: 1;
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .sizes {
    grid-template-columns: 1fr;
  }
}
</style>
