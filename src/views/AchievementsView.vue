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

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem;
  border: 1px dashed var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
  color: var(--muted);
}

.card.unlocked {
  border: 2px solid var(--success);
  color: var(--text);
}

.icon {
  font-size: 1.7rem;
  line-height: 1;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.desc,
.state {
  font-size: 0.85rem;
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
  .back-text {
    display: none;
  }
}
</style>
