<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { formatDuration } from '@/composables/useGameTimer'

defineProps<{ title: string; elapsedSeconds: number; nextPuzzleId?: string }>()
defineEmits<{ restart: [] }>()
</script>

<template>
  <section class="result" aria-labelledby="result-title">
    <h2 id="result-title"><span aria-hidden="true">✓</span> 完成！</h2>
    <p>
      這是「<strong>{{ title }}</strong
      >」，用時
      <strong>{{ formatDuration(elapsedSeconds) }}</strong>
    </p>
    <div class="actions">
      <RouterLink
        v-if="nextPuzzleId"
        class="btn btn-primary"
        :to="{ name: 'game', params: { id: nextPuzzleId } }"
      >
        下一關
      </RouterLink>
      <button type="button" class="btn" @click="$emit('restart')">再玩一次</button>
      <RouterLink class="btn" :to="{ name: 'home' }">回首頁</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.result {
  padding: 1rem 1.25rem;
  border: 2px solid var(--success);
  border-radius: 0.75rem;
  background: var(--surface);
  text-align: center;
}

h2 {
  margin: 0;
  color: var(--success);
  font-size: 1.4rem;
}

p {
  margin: 0.4rem 0 0.8rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}
</style>
