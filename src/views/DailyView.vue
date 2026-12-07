<script setup lang="ts">
import { computed } from 'vue'
import { dailyPuzzle, DAILY_PREFIX, DAILY_SIZE, dateKey } from '@/algorithms/daily'
import GamePlay from '@/components/GamePlay.vue'
import { useProgress } from '@/composables/useProgress'

const progress = useProgress()

// Fixed when the page opens: a game in play keeps its puzzle across midnight.
const today = dateKey()
const puzzle = dailyPuzzle(today)
const [, month, day] = today.split('-').map(Number)
const back = { to: { name: 'home' }, text: '首頁', label: '返回首頁' }

const meta = computed(() => {
  const { current } = progress.dailyStreaks(today)
  const done = progress.daily.value[today] ? ' · 今天已完成' : ''
  return `${DAILY_SIZE} × ${DAILY_SIZE} · 連續 ${current} 天${done}`
})

function complete({ elapsedSeconds, hintsUsed }: { elapsedSeconds: number; hintsUsed: number }) {
  const { isNewBest } = progress.recordDailyCompletion(today, elapsedSeconds, hintsUsed)
  const { current, best } = progress.dailyStreaks(today)
  return {
    isNewBest,
    bestSeconds: progress.daily.value[today]?.bestSeconds,
    note: `連續完成 ${current} 天${current >= best && current > 1 ? '，最長紀錄！' : ''}`,
  }
}
</script>

<template>
  <GamePlay
    :puzzle="puzzle"
    :label="`每日挑戰 ${month}/${day}`"
    :reveal-title="false"
    :meta="meta"
    :back="back"
    :complete="complete"
    :solve="{ name: 'solve', params: { source: 'daily', id: today } }"
    :replace-saves-with-prefix="DAILY_PREFIX"
  />
</template>
