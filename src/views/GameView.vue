<script setup lang="ts">
import { computed } from 'vue'
import { findNextPuzzle, isUnlocked, UNLOCK_REQUIREMENT } from '@/algorithms/progression'
import GamePlay from '@/components/GamePlay.vue'
import MessagePage from '@/components/MessagePage.vue'
import { useProgress } from '@/composables/useProgress'
import { DIFFICULTY_LABEL } from '@/data/labels'
import { getPuzzleById, puzzles } from '@/data/puzzles'

const props = defineProps<{ id: string }>()
const progress = useProgress()

// The route view is keyed by path, so the puzzle never changes during this component's life.
const puzzle = getPuzzleById(props.id)
const index = puzzles.findIndex((p) => p.id === props.id)
const locked = puzzle ? !isUnlocked(puzzle, puzzles, progress.records.value) : false
const back = { to: { name: 'levels' }, text: '關卡', label: '返回關卡選擇' }

const next = computed(() => {
  const nextPuzzle = findNextPuzzle(props.id, puzzles, progress.records.value)
  return nextPuzzle
    ? { to: { name: 'game', params: { id: nextPuzzle.id } }, text: '下一關' }
    : undefined
})

function complete({ elapsedSeconds, hintsUsed }: { elapsedSeconds: number; hintsUsed: number }) {
  const { isNewBest } = progress.recordCompletion(props.id, elapsedSeconds, hintsUsed)
  return { isNewBest, bestSeconds: progress.records.value[props.id]?.bestSeconds }
}

const unlockHint = computed(() => {
  const required = puzzle && UNLOCK_REQUIREMENT[puzzle.difficulty]
  return required ? `完成任 1 個「${DIFFICULTY_LABEL[required]}」關卡後解鎖。` : ''
})
</script>

<template>
  <GamePlay
    v-if="puzzle && !locked"
    :puzzle="puzzle"
    :label="`關卡 ${index + 1}`"
    reveal-title
    :meta="`${puzzle.width} × ${puzzle.height} · ${DIFFICULTY_LABEL[puzzle.difficulty]}`"
    :back="back"
    :complete="complete"
    :solve="{ name: 'solve', params: { source: 'builtin', id: props.id } }"
    :next="next"
  />
  <MessagePage v-else-if="puzzle" title="尚未解鎖" :to="{ name: 'levels' }" link-text="回關卡選擇">
    <span aria-hidden="true">🔒</span> 這個關卡尚未解鎖。{{ unlockHint }}
  </MessagePage>
  <MessagePage v-else title="找不到關卡" :to="{ name: 'levels' }" link-text="回關卡選擇">
    找不到這個關卡。
  </MessagePage>
</template>
