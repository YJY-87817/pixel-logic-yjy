<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { puzzles } from '@/data/puzzles'
import type { Difficulty } from '@/types/game'

const difficultyLabel: Record<Difficulty, string> = {
  easy: '簡單',
  normal: '普通',
  hard: '困難',
}
</script>

<template>
  <div class="home">
    <header class="home-header">
      <ThemeToggle />
    </header>
    <main>
      <h1>Pixel Logic</h1>
      <p class="tagline">依照列與欄的數字提示，填出隱藏的圖案。</p>

      <h2>選擇關卡</h2>
      <ul class="puzzle-list">
        <li v-for="(p, i) in puzzles" :key="p.id">
          <RouterLink class="puzzle-card" :to="{ name: 'game', params: { id: p.id } }">
            <span class="number">{{ i + 1 }}</span>
            <span class="title">關卡 {{ i + 1 }}</span>
            <span class="meta">{{ p.width }} × {{ p.height }}</span>
            <span class="difficulty" :class="p.difficulty">{{
              difficultyLabel[p.difficulty]
            }}</span>
          </RouterLink>
        </li>
      </ul>
    </main>
  </div>
</template>

<style scoped>
.home {
  max-width: 720px;
  margin: 0 auto;
  padding: 0.75rem 1rem 2rem;
}

.home-header {
  display: flex;
  justify-content: flex-end;
}

h1 {
  margin: 0.5rem 0 0;
  font-size: 2.2rem;
  text-align: center;
}

.tagline {
  margin: 0.25rem 0 1.5rem;
  color: var(--muted);
  text-align: center;
}

h2 {
  font-size: 1.1rem;
}

.puzzle-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.puzzle-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas:
    'number title difficulty'
    'number meta difficulty';
  align-items: center;
  column-gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
  color: var(--text);
  text-decoration: none;
}

.puzzle-card:hover {
  border-color: var(--accent);
}

.number {
  grid-area: number;
  color: var(--muted);
  font-size: 1.4rem;
  font-weight: 700;
}

.title {
  grid-area: title;
  font-weight: 600;
}

.meta {
  grid-area: meta;
  color: var(--muted);
  font-size: 0.85rem;
}

.difficulty {
  grid-area: difficulty;
  padding: 0.1rem 0.5rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.8rem;
}

.difficulty.easy {
  color: var(--success);
}

.difficulty.normal {
  color: var(--accent);
}

.difficulty.hard {
  color: var(--cell-mark);
}
</style>
