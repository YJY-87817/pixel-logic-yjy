<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  DIFFICULTY_ORDER,
  isDifficultyUnlocked,
  UNLOCK_REQUIREMENT,
} from '@/algorithms/progression'
import LevelCard from '@/components/LevelCard.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useProgress } from '@/composables/useProgress'
import { DIFFICULTY_LABEL } from '@/data/labels'
import { puzzles } from '@/data/puzzles'

const { records, statusOf, completedCount } = useProgress()

const groups = computed(() =>
  DIFFICULTY_ORDER.map((difficulty) => {
    const required = UNLOCK_REQUIREMENT[difficulty]
    return {
      difficulty,
      unlocked: isDifficultyUnlocked(difficulty, puzzles, records.value),
      hint: required ? `完成任 1 個「${DIFFICULTY_LABEL[required]}」關卡後解鎖` : '',
      items: puzzles
        .map((puzzle, index) => ({ puzzle, number: index + 1 }))
        .filter(({ puzzle }) => puzzle.difficulty === difficulty)
        .map((item) => ({ ...item, status: statusOf(item.puzzle) })),
    }
  }).filter((group) => group.items.length > 0),
)
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>關卡選擇</h1>
      <ThemeToggle />
    </header>
    <main>
      <p class="summary">已完成 {{ completedCount }} / {{ puzzles.length }}</p>
      <section
        v-for="group in groups"
        :key="group.difficulty"
        :aria-labelledby="`group-${group.difficulty}`"
      >
        <h2 :id="`group-${group.difficulty}`">
          {{ DIFFICULTY_LABEL[group.difficulty] }}
          <small v-if="!group.unlocked">🔒 {{ group.hint }}</small>
        </h2>
        <ul class="levels">
          <li v-for="item in group.items" :key="item.puzzle.id">
            <LevelCard
              :puzzle="item.puzzle"
              :number="item.number"
              :status="item.status"
              :record="records[item.puzzle.id]"
            />
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 760px;
  margin: 0 auto;
  padding: 0.75rem 1rem 2rem;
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

.summary {
  color: var(--muted);
  text-align: center;
}

h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  margin: 1.25rem 0 0.5rem;
  font-size: 1.1rem;
}

h2 small {
  color: var(--muted);
  font-size: 0.85rem;
  font-weight: 400;
}

.levels {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 480px) {
  .back-text {
    display: none;
  }
}
</style>
