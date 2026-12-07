<script setup lang="ts">
defineProps<{ clues: number[][]; activeCol: number; satisfied?: boolean[] }>()
</script>

<template>
  <div class="column-clues" aria-label="欄提示">
    <div
      v-for="(line, c) in clues"
      :key="c"
      class="column"
      :class="{
        active: c === activeCol,
        done: satisfied?.[c],
        'thick-right': (c + 1) % 5 === 0 && c !== clues.length - 1,
      }"
      :aria-label="`第 ${c + 1} 欄提示：${line.join(' ')}${satisfied?.[c] ? '（已符合）' : ''}`"
    >
      <span v-for="(n, i) in line" :key="i" aria-hidden="true">{{ n }}</span>
    </div>
  </div>
</template>

<style scoped>
.column-clues {
  display: grid;
  grid-template-columns: repeat(var(--cols), var(--cell));
  gap: 1px;
  padding-inline: 2px;
}

.column {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-block: 0.2rem;
  border-radius: 4px 4px 0 0;
  font-size: var(--clue-font);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.column.active {
  background: var(--cursor-row);
}

.done span {
  opacity: 0.35;
}
</style>
