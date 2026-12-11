<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import PuzzleThumbnail from '@/components/PuzzleThumbnail.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { EDITOR_SIZES, rowsToSolution, useCustomPuzzles } from '@/composables/useCustomPuzzles'
import { formatDuration } from '@/composables/useGameTimer'

const router = useRouter()
const custom = useCustomPuzzles()
const confirmingDelete = ref<string | null>(null)

function createPuzzle(size: number) {
  void router.push({ name: 'editor', params: { id: custom.create(size) } })
}

function remove(id: string) {
  custom.remove(id)
  confirmingDelete.value = null
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>關卡編輯器</h1>
      <ThemeToggle />
    </header>
    <main>
      <section class="panel" aria-labelledby="new-title">
        <h2 id="new-title">新增關卡</h2>
        <div class="sizes">
          <button
            v-for="size in EDITOR_SIZES"
            :key="size"
            type="button"
            class="btn"
            @click="createPuzzle(size)"
          >
            {{ size }} × {{ size }}
          </button>
        </div>
      </section>

      <h2>我的關卡</h2>
      <p v-if="custom.list.value.length === 0" class="muted">
        還沒有自己的關卡。選一個尺寸開始畫吧！關卡只存在這個瀏覽器中，可用分享連結傳給別人。
      </p>
      <ul v-else class="list">
        <li v-for="item in custom.list.value" :key="item.id" class="item">
          <PuzzleThumbnail :solution="rowsToSolution(item.rows)" :label="`${item.title} 的圖案`" />
          <div class="info">
            <strong>{{ item.title }}</strong>
            <span class="muted">
              {{ item.rows[0]!.length }} × {{ item.rows.length }}
              <template v-if="item.bestSeconds !== undefined">
                · 最佳 {{ formatDuration(item.bestSeconds) }}
              </template>
            </span>
          </div>
          <div
            v-if="confirmingDelete === item.id"
            class="actions"
            role="group"
            aria-label="確認刪除"
          >
            <span>確定刪除？</span>
            <button type="button" class="btn danger" @click="remove(item.id)">刪除</button>
            <button type="button" class="btn" @click="confirmingDelete = null">取消</button>
          </div>
          <div v-else class="actions">
            <RouterLink class="btn" :to="{ name: 'editor', params: { id: item.id } }"
              >編輯</RouterLink
            >
            <RouterLink class="btn" :to="{ name: 'custom-play', params: { id: item.id } }">
              試玩
            </RouterLink>
            <button
              type="button"
              class="btn"
              :aria-label="`刪除 ${item.title}`"
              @click="confirmingDelete = item.id"
            >
              刪除
            </button>
          </div>
        </li>
      </ul>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 880px;
  margin: 0 auto;
  padding: 1rem 1rem 2.5rem;
}

.page-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
  text-align: center;
}

h2 {
  font-size: 1.1rem;
}

.panel {
  margin-top: 0.9rem;
  padding: 1.1rem 1.25rem 1.25rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.sizes,
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.muted {
  color: var(--muted);
}

.list {
  display: grid;
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 8rem;
  gap: 0.1rem;
}

.danger {
  border-color: var(--danger);
  color: var(--danger);
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .item {
    align-items: flex-start;
  }

  .item .actions {
    width: 100%;
  }
}
</style>
