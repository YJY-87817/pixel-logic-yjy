<script setup lang="ts">
import { hashSeed } from '@/algorithms/random'
import { decodeShareCode } from '@/algorithms/shareCode'
import { computed, onMounted } from 'vue'
import GamePlay from '@/components/GamePlay.vue'
import MessagePage from '@/components/MessagePage.vue'
import { useUniquenessCheck } from '@/composables/useUniquenessCheck'
import type { PuzzleDefinition } from '@/types/game'

const props = defineProps<{ code: string }>()

const shared = decodeShareCode(props.code)
const hasCells = shared?.solution.some((row) => row.some(Boolean)) ?? false
const puzzle: PuzzleDefinition | null =
  shared && hasCells
    ? {
        id: `shared-${hashSeed(props.code)}`,
        title: shared.title,
        width: shared.solution[0]!.length,
        height: shared.solution.length,
        solution: shared.solution,
        difficulty: 'normal',
      }
    : null
// Links can be edited by hand, so the editor's uniqueness promise is checked again here,
// in a Web Worker so a hard drawing cannot freeze the page.
const check = useUniquenessCheck()
onMounted(() => {
  if (puzzle) check.checkNow(puzzle.solution as boolean[][])
})
const meta = computed(() => {
  if (!puzzle) return ''
  const size = `${puzzle.width} × ${puzzle.height}`
  if (check.checking.value || !check.report.value) return `${size} · 正在確認是否唯一解…`
  switch (check.report.value.status) {
    case 'unique':
      return size
    case 'aborted':
      return `${size} · ⚠ 題目太複雜，無法確認是否唯一解`
    default:
      return `${size} · ⚠ 這個題目不是唯一解`
  }
})
const back = { to: { name: 'home' }, text: '首頁', label: '返回首頁' }
const complete = () => ({ isNewBest: false })
</script>

<template>
  <GamePlay
    v-if="puzzle"
    :puzzle="puzzle"
    label="分享的題目"
    reveal-title
    :meta="meta"
    :back="back"
    :complete="complete"
    replace-saves-with-prefix="shared-"
  />
  <MessagePage v-else title="無法開啟題目" :to="{ name: 'home' }" link-text="回首頁">
    這個分享連結已損壞或不完整。
  </MessagePage>
</template>
