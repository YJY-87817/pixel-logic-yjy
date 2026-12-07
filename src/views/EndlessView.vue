<script setup lang="ts">
import { ref } from 'vue'
import { ENDLESS_PREFIX, endlessPuzzle } from '@/algorithms/challenges'
import GamePlay from '@/components/GamePlay.vue'
import { useChallenges } from '@/composables/useChallenges'

const challenges = useChallenges()
// Fixed for this page: the route view is keyed, so "next" re-mounts with the next puzzle.
const { seed, index } = challenges.currentRun()
const puzzle = endlessPuzzle(seed, index)
const back = { to: { name: 'challenge' }, text: '挑戰', label: '返回挑戰模式' }
const nextKey = ref(0)

function complete() {
  const { solved, isNewBest } = challenges.recordEndlessSolve(seed, index)
  nextKey.value = solved
  return { isNewBest: false, note: `這一輪已連續解 ${solved} 題${isNewBest ? '，新紀錄！' : ''}` }
}
</script>

<template>
  <GamePlay
    :puzzle="puzzle"
    :label="`無盡模式 第 ${index + 1} 題`"
    :reveal-title="false"
    :meta="`${puzzle.width} × ${puzzle.height} · 最多連續 ${challenges.endless.value.best} 題`"
    :back="back"
    :complete="complete"
    :next="{ to: { name: 'endless', query: { n: nextKey } }, text: '下一題' }"
    :replace-saves-with-prefix="ENDLESS_PREFIX"
  />
</template>
