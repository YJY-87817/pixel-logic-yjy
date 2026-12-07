<script setup lang="ts">
defineProps<{ clues: number[][]; activeRow: number }>()
</script>

<template>
  <div class="row-clues" aria-label="列提示">
    <div
      v-for="(line, r) in clues"
      :key="r"
      class="row"
      :class="{ active: r === activeRow }"
      :aria-label="`第 ${r + 1} 列提示：${line.join(' ')}`"
    >
      <span v-for="(n, i) in line" :key="i" aria-hidden="true">{{ n }}</span>
    </div>
  </div>
</template>

<style scoped>
.row-clues {
  display: grid;
  grid-template-rows: repeat(var(--rows), var(--cell));
  gap: 1px;
  padding-block: 2px;
}

.row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.3em;
  padding-inline: 0.25rem;
  border-radius: 4px 0 0 4px;
  font-size: var(--clue-font);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.row.active {
  background: var(--cursor-row);
}
</style>
