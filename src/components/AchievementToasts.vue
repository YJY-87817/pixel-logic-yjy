<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useAchievements } from '@/composables/useAchievements'

const { achievements, sync, toasts, dismiss } = useAchievements()

onMounted(() => {
  // Achievements already earned before this feature existed are recorded quietly.
  sync(false)
})

// Any change to saved data may unlock something.
watch(
  () => achievements.value.filter((a) => a.unlocked).length,
  () => sync(),
)

watch(
  () => toasts.value.map((t) => t.id).join(),
  () => {
    for (const toast of toasts.value) setTimeout(() => dismiss(toast.id), 5000)
  },
)
</script>

<template>
  <div class="toasts" aria-live="polite">
    <div v-for="toast in toasts" :key="toast.id" class="toast" role="status">
      <span class="icon" aria-hidden="true">{{ toast.icon }}</span>
      <div>
        <strong>解鎖成就：{{ toast.title }}</strong>
        <p>{{ toast.description }}</p>
      </div>
      <button type="button" class="close" aria-label="關閉" @click="dismiss(toast.id)">×</button>
    </div>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: min(22rem, calc(100vw - 2rem));
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.7rem 0.8rem;
  border: 2px solid var(--success);
  border-radius: 0.75rem;
  background: var(--surface);
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.18);
  animation: slide-in 220ms ease-out;
}

.icon {
  font-size: 1.5rem;
  line-height: 1;
}

p {
  margin: 0.15rem 0 0;
  color: var(--muted);
  font-size: 0.85rem;
}

.close {
  margin-left: auto;
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 1.2rem;
  cursor: pointer;
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateY(0.75rem);
  }
}
</style>
