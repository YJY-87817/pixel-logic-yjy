<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { TIME_LIMITS } from '@/algorithms/challenges'
import { generateRandomPuzzle } from '@/algorithms/puzzleGenerator'
import { randomSeed } from '@/algorithms/random'
import GamePlay from '@/components/GamePlay.vue'
import MessagePage from '@/components/MessagePage.vue'
import { useChallenges } from '@/composables/useChallenges'
import { formatDuration } from '@/composables/useGameTimer'

const props = defineProps<{ size: string; seed: string }>()
const challenges = useChallenges()

const size = Number(props.size)
const seed = Number(props.seed)
const limit = TIME_LIMITS[size]
const valid = limit !== undefined && /^\d+$/.test(props.seed) && seed <= 0xffffffff
const puzzle = valid ? generateRandomPuzzle({ size, seed }) : null
const back = { to: { name: 'challenge' }, text: '挑戰', label: '返回挑戰模式' }
const next = computed(() => ({
  to: { name: 'timed', params: { size, seed: randomSeed() } },
  text: '再挑戰一題',
}))

onMounted(() => {
  if (puzzle) challenges.startTimed(size)
})

function complete({ elapsedSeconds }: { elapsedSeconds: number; hintsUsed: number }) {
  const { isNewBest, bestSeconds } = challenges.recordTimedSuccess(size, elapsedSeconds)
  const left = limit! - elapsedSeconds
  return { isNewBest, bestSeconds, note: `挑戰成功！還剩 ${formatDuration(Math.max(0, left))}` }
}
</script>

<template>
  <GamePlay
    v-if="puzzle"
    :puzzle="puzzle"
    :label="`限時 ${size} × ${size}`"
    :reveal-title="false"
    :meta="`限時 ${formatDuration(limit!)} · 不能使用提示`"
    :back="back"
    :complete="complete"
    :next="next"
    :time-limit="limit"
    :allow-hints="false"
    :autosave="false"
    :allow-restart="false"
  />
  <MessagePage v-else title="找不到題目" :to="{ name: 'challenge' }" link-text="回挑戰模式">
    這個限時題目的網址不正確。
  </MessagePage>
</template>
