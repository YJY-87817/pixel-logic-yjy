<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import LevelCard from '@/components/LevelCard.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'

const { records, statusOf, completedCount } = useProgress()

const groups = computed(() => {
  const result: Array<{
    id: string
    size: string
    items: Array<{ puzzle: (typeof puzzles)[number]; number: number; status: ReturnType<typeof statusOf> }>
    completed: number
  }> = []

  puzzles.forEach((puzzle, index) => {
    const size = puzzle.width + '×' + puzzle.height
    let group = result.find((item) => item.size === size)
    if (!group) {
      group = { id: puzzle.width + 'x' + puzzle.height, size, items: [], completed: 0 }
      result.push(group)
    }
    const status = statusOf(puzzle)
    group.items.push({ puzzle, number: index + 1, status })
    if (status === 'completed') group.completed += 1
  })
  return result
})

const completionPercent = computed(() =>
  puzzles.length ? Math.round((completedCount.value / puzzles.length) * 100) : 0,
)
</script>

<template>
  <div class="page level-page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>關卡選擇</h1>
      <ThemeToggle />
    </header>
    <main>
      <section class="progress-overview" aria-label="關卡完成進度">
        <div>
          <span class="eyebrow">YOUR COLLECTION</span>
          <p class="summary">
            已完成 <strong>{{ completedCount }}</strong> / {{ puzzles.length }} 關
          </p>
        </div>
        <strong class="progress-percent">{{ completionPercent }}%</strong>
        <div
          class="progress-track"
          role="progressbar"
          aria-label="已完成關卡"
          :aria-valuenow="completedCount"
          :aria-valuemin="0"
          :aria-valuemax="puzzles.length"
        >
          <span :style="{ width: completionPercent + '%' }"></span>
        </div>
      </section>

      <section v-for="group in groups" :key="group.id" class="size-section" :aria-labelledby="'group-' + group.id">
        <div class="section-heading">
          <div>
            <span class="eyebrow">BOARD SIZE</span>
            <h2 :id="'group-' + group.id">{{ group.size }}</h2>
          </div>
          <span class="section-progress">{{ group.completed }} / {{ group.items.length }} 完成</span>
        </div>
        <ul class="levels">
          <li v-for="item in group.items" :key="item.puzzle.id">
            <LevelCard :puzzle="item.puzzle" :number="item.number" :status="item.status" :record="records[item.puzzle.id]" />
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 900px;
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

.progress-overview {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: 0.35rem 1rem;
  padding: 1.2rem 1.35rem;
  margin-bottom: 1.8rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.eyebrow {
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.15em;
}

.summary {
  margin: 0.15rem 0 0;
  color: var(--muted);
}

.summary strong {
  color: var(--text);
  font-size: 1.25rem;
}

.progress-percent {
  color: var(--accent);
  font-size: 1.3rem;
  font-variant-numeric: tabular-nums;
}

.progress-track {
  grid-column: 1 / -1;
  height: 0.55rem;
  margin-top: 0.35rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-soft);
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition: width 220ms ease;
}

.size-section {
  margin-top: 1.7rem;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.section-heading h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0.15rem 0 0;
  font-size: 1.3rem;
}

.section-progress {
  color: var(--muted);
  font-size: 0.78rem;
  white-space: nowrap;
}

.levels {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .levels {
    grid-template-columns: 1fr;
  }

  .section-heading {
    align-items: flex-start;
  }
}
</style>
