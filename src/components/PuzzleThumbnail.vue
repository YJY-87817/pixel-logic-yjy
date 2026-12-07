<script setup lang="ts">
import { computed } from 'vue'
import type { Solution } from '@/types/game'

const props = defineProps<{ solution: Solution; label: string }>()

const width = computed(() => props.solution[0]?.length ?? 0)
const cells = computed(() =>
  props.solution.flatMap((row, r) => row.flatMap((filled, c) => (filled ? [{ r, c }] : []))),
)
</script>

<template>
  <svg
    class="thumbnail"
    :viewBox="`0 0 ${width} ${solution.length}`"
    role="img"
    :aria-label="label"
    shape-rendering="crispEdges"
  >
    <rect
      v-for="cell in cells"
      :key="`${cell.r}-${cell.c}`"
      :x="cell.c"
      :y="cell.r"
      width="1"
      height="1"
    />
  </svg>
</template>

<style scoped>
.thumbnail {
  width: 3rem;
  height: 3rem;
  padding: 0.2rem;
  border: 1px solid var(--line);
  border-radius: 0.35rem;
  background: var(--cell-bg);
  fill: var(--cell-filled);
}
</style>
