<script setup lang="ts">
import { computed } from 'vue'
import { generateRandomPuzzle, RANDOM_SIZES } from '@/algorithms/puzzleGenerator'
import { randomSeed } from '@/algorithms/random'
import GamePlay from '@/components/GamePlay.vue'
import MessagePage from '@/components/MessagePage.vue'
import { useProgress } from '@/composables/useProgress'

const props = defineProps<{ size: string; seed: string }>()
const progress = useProgress()

const size = Number(props.size)
const seed = Number(props.seed)
const valid =
  (RANDOM_SIZES as readonly number[]).includes(size) &&
  /^\d+$/.test(props.seed) &&
  seed <= 0xffffffff

// The seed fully determines the puzzle, so a reload or shared link shows the same one.
const puzzle = valid ? generateRandomPuzzle({ size, seed }) : null
const back = { to: { name: 'random' }, text: '隨機', label: '返回隨機題目' }
const next = computed(() => ({
  to: { name: 'random-play', params: { size, seed: randomSeed() } },
  text: '再來一題',
}))

function complete({ elapsedSeconds, hintsUsed }: { elapsedSeconds: number; hintsUsed: number }) {
  const { isNewBest, stats, repeated } = progress.recordRandomCompletion(
    size,
    elapsedSeconds,
    hintsUsed,
    puzzle?.id,
    seed,
  )
  return {
    isNewBest,
    bestSeconds: stats.bestSeconds,
    ...(repeated ? { note: '這題已經解過，這次不計入完成數與最佳時間。' } : {}),
  }
}
</script>

<template>
  <GamePlay
    v-if="puzzle"
    :puzzle="puzzle"
    :label="`隨機 ${size} × ${size}`"
    :reveal-title="false"
    :meta="`題號 ${seed}`"
    :back="back"
    :complete="complete"
    :solve="{ name: 'solve', params: { source: 'random', id: `${size}-${seed}` } }"
    :next="next"
    :replace-saves-with-prefix="`random-${size}-`"
  />
  <MessagePage v-else title="找不到題目" :to="{ name: 'random' }" link-text="回隨機題目">
    這個隨機題目的網址不正確。
  </MessagePage>
</template>
