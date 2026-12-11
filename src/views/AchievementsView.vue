<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useAchievements } from '@/composables/useAchievements'

const { achievements, unlockedCount } = useAchievements()
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('zh-TW')
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>成就</h1>
      <ThemeToggle />
    </header>
    <main>
      <p class="summary">已解鎖 {{ unlockedCount }} / {{ achievements.length }}</p>
      <ul class="grid">
        <li
          v-for="a in achievements"
          :key="a.id"
          class="card"
          :class="{ unlocked: a.unlocked }"
          :aria-label="`${a.title}：${a.unlocked ? '已解鎖' : '未解鎖'}`"
        >
          <span class="icon" aria-hidden="true">{{ a.unlocked ? a.icon : '🔒' }}</span>
          <div class="info">
            <strong>{{ a.title }}</strong>
            <span class="desc">{{ a.description }}</span>
            <span v-if="a.unlocked" class="state">
              ✓ 已解鎖<template v-if="a.unlockedAt"> · {{ formatDate(a.unlockedAt) }}</template>
            </span>
            <span v-else-if="a.target > 1" class="state">
              <progress :value="a.current" :max="a.target"></progress>
              {{ a.current }} / {{ a.target }}
            </span>
          </div>
        </li>
      </ul>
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

.summary {
  display: inline-flex;
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 0.82rem;
  font-weight: 700;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  gap: 0.8rem;
  min-height: 6.1rem;
  padding: 0.95rem;
  border: 1px dashed var(--line);
  border-radius: 1rem;
  background: var(--surface);
  color: var(--muted);
}

.card.unlocked {
  border: 1px solid color-mix(in srgb, var(--success) 55%, var(--line));
  background: color-mix(in srgb, var(--success) 5%, var(--surface));
  color: var(--text);
}

.icon {
  display: grid;
  flex: 0 0 2.5rem;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border-radius: 0.8rem;
  background: var(--surface-soft);
  font-size: 1.35rem;
  line-height: 1;
}

.info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.18rem;
}

.desc,
.state {
  font-size: 0.8rem;
}

.unlocked .state {
  color: var(--success);
}

progress {
  width: 6rem;
  vertical-align: middle;
  accent-color: var(--accent);
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }
}
</style>
