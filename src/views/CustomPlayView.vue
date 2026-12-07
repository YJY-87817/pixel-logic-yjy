<script setup lang="ts">
import GamePlay from '@/components/GamePlay.vue'
import MessagePage from '@/components/MessagePage.vue'
import { useCustomPuzzles } from '@/composables/useCustomPuzzles'

const props = defineProps<{ id: string }>()
const custom = useCustomPuzzles()
const puzzle = custom.toDefinition(props.id)
const hasCells = puzzle?.solution.some((row) => row.some(Boolean)) ?? false
const back = { to: { name: 'editor', params: { id: props.id } }, text: '編輯', label: '返回編輯' }

function complete({ elapsedSeconds, hintsUsed }: { elapsedSeconds: number; hintsUsed: number }) {
  return custom.recordCompletion(props.id, elapsedSeconds, hintsUsed)
}
</script>

<template>
  <GamePlay
    v-if="puzzle && hasCells"
    :puzzle="puzzle"
    :label="puzzle.title"
    :reveal-title="false"
    :meta="`${puzzle.width} × ${puzzle.height} · 我的關卡`"
    :back="back"
    :complete="complete"
    :solve="{ name: 'solve', params: { source: 'custom', id: props.id } }"
  />
  <MessagePage
    v-else
    :title="puzzle ? '還沒有圖案' : '找不到關卡'"
    :to="{ name: 'editor-list' }"
    link-text="回我的關卡"
  >
    {{ puzzle ? '先在編輯器畫出圖案再試玩。' : '這個自訂關卡不存在，可能已被刪除。' }}
  </MessagePage>
</template>
