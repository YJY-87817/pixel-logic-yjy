<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { formatDuration } from '@/composables/useGameTimer'
import { STATUS_LABEL } from '@/data/labels'
import type { PuzzleDefinition, PuzzleRecord, PuzzleStatus } from '@/types/game'
import PuzzleThumbnail from './PuzzleThumbnail.vue'

defineProps<{
  puzzle: PuzzleDefinition
  number: number
  status: PuzzleStatus
  record?: PuzzleRecord
}>()
</script>

<template>
  <div v-if="status === 'locked'" class="level-card locked" aria-disabled="true">
    <span class="icon" aria-hidden="true">🔒</span>
    <span class="name">關卡 {{ number }}</span>
    <span class="meta">{{ puzzle.width }} × {{ puzzle.height }}</span>
    <span class="status">{{ STATUS_LABEL.locked }}</span>
  </div>
  <RouterLink
    v-else
    class="level-card"
    :class="status"
    :to="{ name: 'game', params: { id: puzzle.id } }"
  >
    <PuzzleThumbnail
      v-if="status === 'completed'"
      class="icon"
      :solution="puzzle.solution"
      :label="`${puzzle.title} 的圖案`"
    />
    <span v-else class="icon number" aria-hidden="true">{{ number }}</span>
    <span class="name">
      {{ status === 'completed' ? puzzle.title : `關卡 ${number}` }}
    </span>
    <span class="meta">
      <span>{{ puzzle.width }} × {{ puzzle.height }}</span>
      <span v-if="record?.bestSeconds !== undefined"
        >最佳 {{ formatDuration(record.bestSeconds) }}</span
      >
    </span>
    <span class="status">
      <span v-if="status === 'completed'" aria-hidden="true">✓ </span>{{ STATUS_LABEL[status] }}
    </span>
  </RouterLink>
</template>

<style scoped>
.level-card {
  display: grid;
  grid-template-columns: 3rem 1fr auto;
  grid-template-areas:
    'icon name status'
    'icon meta status';
  align-items: center;
  column-gap: 0.75rem;
  min-height: 4.5rem;
  padding: 0.65rem 0.9rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
  color: var(--text);
  text-decoration: none;
}

a.level-card:hover {
  border-color: var(--accent);
}

.icon {
  grid-area: icon;
  justify-self: center;
}

.number {
  color: var(--muted);
  font-size: 1.4rem;
  font-weight: 700;
}

.name {
  grid-area: name;
  font-weight: 600;
}

.meta {
  grid-area: meta;
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.6rem;
  color: var(--muted);
  font-size: 0.85rem;
}

.meta > span {
  white-space: nowrap;
}

.status {
  grid-area: status;
  padding: 0.1rem 0.5rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.8rem;
  white-space: nowrap;
}

.new .status {
  color: var(--muted);
}

.inProgress {
  border-color: var(--accent);
}

.inProgress .status {
  color: var(--accent);
}

.completed .status {
  color: var(--success);
}

.locked {
  border-style: dashed;
  color: var(--muted);
  cursor: not-allowed;
}

.locked .icon {
  font-size: 1.2rem;
}
</style>
