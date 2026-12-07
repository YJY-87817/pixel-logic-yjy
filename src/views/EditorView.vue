<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { MAX_TITLE_LENGTH } from '@/algorithms/shareCode'
import GameBoard from '@/components/GameBoard.vue'
import MessagePage from '@/components/MessagePage.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useCustomPuzzles } from '@/composables/useCustomPuzzles'
import { useEditor } from '@/composables/useEditor'
import { useUniquenessCheck } from '@/composables/useUniquenessCheck'

const props = defineProps<{ id: string }>()
const router = useRouter()
const custom = useCustomPuzzles()
const saved = custom.get(props.id)

const check = useUniquenessCheck()
const editor = saved
  ? useEditor(saved.rows, (rows) => {
      custom.update(props.id, { rows })
      check.schedule(editor!.solution.value)
      shareUrl.value = ''
    })
  : null

const title = ref(saved?.title ?? '')
const shareUrl = ref('')
const copied = ref(false)

onMounted(() => {
  if (editor) check.checkNow(editor.solution.value)
})

function saveTitle() {
  custom.update(props.id, { title: title.value })
  shareUrl.value = ''
}

/** Cells that differ between two solutions, shown with the hint marker. */
const ambiguous = computed(() => {
  if (!editor) return []
  const flags = editor.board.value.map((row) => row.map(() => false))
  if (!check.checking.value) {
    for (const [r, c] of check.report.value?.ambiguous ?? []) flags[r]![c] = true
  }
  return flags
})

const status = computed(() => {
  if (check.checking.value || !check.report.value) return { text: '檢查中…', tone: 'muted' }
  switch (check.report.value.status) {
    case 'empty':
      return { text: '畫出圖案後，就能試玩與分享。', tone: 'muted' }
    case 'unique':
      return { text: '✓ 唯一解：可以試玩與分享。', tone: 'ok' }
    case 'multiple':
      return {
        text: '⚠ 有多個解：藍點的格子在另一個解中不同，玩家可能填出不一樣的圖案。仍可保存與試玩，但無法分享。',
        tone: 'warn',
      }
    default:
      return { text: '⚠ 圖案太複雜，無法在時限內確認是否唯一解，因此無法分享。', tone: 'warn' }
  }
})

const isUnique = computed(() => !check.checking.value && check.report.value?.status === 'unique')
const isEmpty = computed(() => !editor?.solution.value.some((row) => row.some(Boolean)))

async function share() {
  const code = custom.shareCode(props.id)
  if (!code) return
  const href = router.resolve({ name: 'shared', params: { code } }).href
  shareUrl.value = new URL(href, window.location.origin).toString()
  copied.value = false
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
  } catch {
    // Clipboard blocked: the link is shown for manual copying.
  }
}
</script>

<template>
  <div v-if="editor" class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'editor-list' }" aria-label="返回我的關卡">
        <span aria-hidden="true">←</span><span class="back-text">我的關卡</span>
      </RouterLink>
      <h1>編輯關卡</h1>
      <ThemeToggle />
    </header>

    <main class="editor-main">
      <label class="title-field">
        <span>名稱</span>
        <input v-model="title" type="text" :maxlength="MAX_TITLE_LENGTH" @change="saveTitle" />
      </label>
      <p class="muted">
        {{ editor.width }} × {{ editor.height }} ·
        點擊或拖曳畫出圖案，提示數字會即時更新，自動保存。
      </p>

      <GameBoard
        :board="editor.board.value"
        :hinted="ambiguous"
        :clues="editor.clues.value"
        :cursor="editor.cursor.value"
        mode="fill"
        :disabled="false"
        :dim-satisfied="false"
        @action="(r, c) => editor!.toggleAt(r, c)"
        @stroke-start="(r, c) => editor!.startStroke(r, c)"
        @stroke-move="editor.continueStroke"
        @stroke-end="editor.endStroke"
        @move="editor.moveCursor"
        @focus-cell="editor.setCursor"
      />

      <p class="status" :class="status.tone" role="status">{{ status.text }}</p>

      <div class="toolbar">
        <button
          type="button"
          class="btn icon"
          :disabled="!editor.canUndo.value"
          aria-label="復原"
          @click="editor.undo"
        >
          <span aria-hidden="true">↶</span>
        </button>
        <button
          type="button"
          class="btn icon"
          :disabled="!editor.canRedo.value"
          aria-label="重做"
          @click="editor.redo"
        >
          <span aria-hidden="true">↷</span>
        </button>
        <button type="button" class="btn" :disabled="isEmpty" @click="editor.clear">清除</button>
        <RouterLink v-if="!isEmpty" class="btn" :to="{ name: 'custom-play', params: { id } }">
          試玩
        </RouterLink>
        <RouterLink
          v-if="isUnique"
          class="btn"
          :to="{ name: 'solve', params: { source: 'custom', id } }"
        >
          解題步驟
        </RouterLink>
        <button type="button" class="btn btn-primary" :disabled="!isUnique" @click="share">
          分享連結
        </button>
      </div>

      <div v-if="shareUrl" class="share">
        <label>
          <span>{{ copied ? '已複製連結：' : '分享連結（請手動複製）：' }}</span>
          <input
            :value="shareUrl"
            type="text"
            readonly
            @focus="($event.target as HTMLInputElement).select()"
          />
        </label>
      </div>
    </main>
  </div>
  <MessagePage v-else title="找不到關卡" :to="{ name: 'editor-list' }" link-text="回我的關卡">
    這個自訂關卡不存在，可能已被刪除。
  </MessagePage>
</template>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 0.75rem 0.5rem 2rem;
}

.page-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.5rem;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
}

.editor-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.title-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

input[type='text'] {
  min-height: 2.5rem;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--surface);
  color: var(--text);
  font: inherit;
}

.title-field input {
  width: min(20rem, 70vw);
}

.muted {
  margin: 0;
  color: var(--muted);
  text-align: center;
}

.status {
  max-width: 36rem;
  margin: 0;
  text-align: center;
}

.status.ok {
  color: var(--success);
}

.status.warn {
  color: var(--cell-mark);
}

.status.muted {
  color: var(--muted);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.icon {
  min-width: 2.75rem;
  font-size: 1.15rem;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.share {
  width: min(36rem, 100%);
}

.share label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.share input {
  width: 100%;
}

@media (max-width: 480px) {
  .back-text {
    display: none;
  }
}
</style>
