<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { formatDuration } from '@/composables/useGameTimer'

defineProps<{
  /** The picture's name, when it should be revealed. */
  title?: string
  elapsedSeconds: number
  bestSeconds?: number
  isNewBest: boolean
  hintsUsed: number
  note?: string
  /** Show "play again"; defaults to true. */
  allowRestart?: boolean
  /** Solution steps page; opened as already solved. */
  solve?: RouteLocationRaw
  next?: { to: RouteLocationRaw; text: string }
  back: { to: RouteLocationRaw; text: string }
}>()
defineEmits<{ restart: [] }>()
</script>

<template>
  <section class="result" aria-labelledby="result-title">
    <h2 id="result-title"><span aria-hidden="true">✓</span> 完成！</h2>
    <p>
      <template v-if="title"
        >這是「<strong>{{ title }}</strong
        >」，</template
      >用時
      <strong>{{ formatDuration(elapsedSeconds) }}</strong>
    </p>
    <p v-if="hintsUsed > 0" class="best">使用提示 {{ hintsUsed }} 次，不計入最佳時間</p>
    <p v-else-if="isNewBest" class="best new-best">新紀錄！</p>
    <p v-else-if="bestSeconds !== undefined" class="best">
      最佳時間 {{ formatDuration(bestSeconds) }}
    </p>
    <p v-if="note" class="note">{{ note }}</p>
    <div class="actions">
      <RouterLink v-if="next" class="btn btn-primary" :to="next.to">{{ next.text }}</RouterLink>
      <button v-if="allowRestart !== false" type="button" class="btn" @click="$emit('restart')">
        再玩一次
      </button>
      <RouterLink
        v-if="solve"
        class="btn"
        :to="typeof solve === 'string' ? solve : { ...solve, query: { done: '1' } }"
      >
        看解法
      </RouterLink>
      <RouterLink class="btn" :to="back.to">{{ back.text }}</RouterLink>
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
  margin: 0.4rem 0 0;
}

.best {
  color: var(--muted);
  font-size: 0.9rem;
}

.new-best {
  color: var(--success);
  font-weight: 700;
}

.note {
  font-weight: 600;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.8rem;
}
</style>
