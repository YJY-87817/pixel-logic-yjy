<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getSizeBand } from '@/algorithms/progression'
import LevelCard from '@/components/LevelCard.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'

const PAGE_SIZE = 50
const { records, statusOf, completedCount } = useProgress()

const groups = computed(() => {
  const grouped = new Map<
    string,
    {
      id: string
      size: string
      items: Array<{
        puzzle: (typeof puzzles)[number]
        number: number
        status: ReturnType<typeof statusOf>
      }>
      completed: number
    }
  >()

  puzzles.forEach((puzzle, index) => {
    const { id, label } = getSizeBand(puzzle)
    let group = grouped.get(id)
    if (!group) {
      group = {
        id,
        size: label,
        items: [],
        completed: 0,
      }
      grouped.set(id, group)
    }

    const status = statusOf(puzzle)
    group.items.push({ puzzle, number: index + 1, status })
    if (status === 'completed') group.completed += 1
  })

  return Array.from(grouped.values())
})

const selectedSize = ref('5')
const currentPage = ref(1)
const activeGroup = computed(
  () => groups.value.find((group) => group.id === selectedSize.value) ?? groups.value[0],
)
const pageCount = computed(() =>
  Math.max(1, Math.ceil((activeGroup.value?.items.length ?? 0) / PAGE_SIZE)),
)
const visibleItems = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return activeGroup.value?.items.slice(start, start + PAGE_SIZE) ?? []
})
const rangeStart = computed(() =>
  activeGroup.value?.items.length ? (currentPage.value - 1) * PAGE_SIZE + 1 : 0,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, activeGroup.value?.items.length ?? 0),
)
const completionPercent = computed(() =>
  puzzles.length ? Math.round((completedCount.value / puzzles.length) * 100) : 0,
)

function selectSize(id: string) {
  selectedSize.value = id
  currentPage.value = 1
}

function previousPage() {
  if (currentPage.value > 1) currentPage.value -= 1
}

function nextPage() {
  if (currentPage.value < pageCount.value) currentPage.value += 1
}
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

      <nav class="size-selector" aria-label="依棋盤較長邊的格數篩選">
        <button
          v-for="group in groups"
          :key="group.id"
          type="button"
          class="size-option"
          :class="{ active: activeGroup?.id === group.id }"
          :data-size="group.id"
          :aria-pressed="activeGroup?.id === group.id"
          @click="selectSize(group.id)"
        >
          <strong>{{ group.size }}</strong>
          <span>{{ group.items.length.toLocaleString() }} 題</span>
          <small>{{ group.completed }} 完成</small>
        </button>
      </nav>

      <section v-if="activeGroup" class="size-section" :aria-labelledby="'group-' + activeGroup.id">
        <div class="section-heading">
          <div>
            <span class="eyebrow">BOARD SIZE</span>
            <h2 :id="'group-' + activeGroup.id">邊長 {{ activeGroup.size }}</h2>
          </div>
          <span class="section-progress">
            {{ activeGroup.completed }} / {{ activeGroup.items.length }} 完成
          </span>
        </div>
        <ul class="levels">
          <li v-for="item in visibleItems" :key="item.puzzle.id">
            <LevelCard
              :puzzle="item.puzzle"
              :number="item.number"
              :status="item.status"
              :record="records[item.puzzle.id]"
            />
          </li>
        </ul>
        <nav class="page-controls" aria-label="關卡分頁">
          <button
            type="button"
            class="btn page-button"
            :disabled="currentPage === 1"
            @click="previousPage"
          >
            上一頁
          </button>
          <span> 第 {{ currentPage }} / {{ pageCount }} 頁 · {{ rangeStart }}–{{ rangeEnd }} </span>
          <button
            type="button"
            class="btn page-button"
            :disabled="currentPage >= pageCount"
            @click="nextPage"
          >
            下一頁
          </button>
        </nav>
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
  margin-bottom: 1rem;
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

.size-selector {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 1.5rem;
}

.size-option {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
  padding: 0.8rem;
  border: 1px solid var(--line);
  border-radius: 0.85rem;
  background: var(--surface);
  color: var(--text);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 150ms ease,
    background 150ms ease;
}

.size-option:hover,
.size-option.active {
  border-color: var(--accent);
}

.size-option.active {
  background: var(--accent-soft);
}

.size-option strong {
  font-size: 1rem;
}

.size-option span,
.size-option small {
  color: var(--muted);
  font-size: 0.75rem;
}

.size-section {
  margin-top: 1.25rem;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.section-heading h2 {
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

.page-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 1.25rem;
  color: var(--muted);
  font-size: 0.8rem;
}

.page-button {
  min-width: 5rem;
}

.page-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .size-selector {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .levels {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .section-heading {
    align-items: flex-start;
  }

  .page-controls {
    gap: 0.5rem;
    font-size: 0.72rem;
  }

  .page-button {
    min-width: auto;
    padding-inline: 0.7rem;
  }
}
</style>
