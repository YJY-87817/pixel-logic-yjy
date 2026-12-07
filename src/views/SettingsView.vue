<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import type { Theme } from '@/types/game'

const { settings, updateSettings } = useSettings()
const { clearAllProgress, completedCount, progress } = useProgress()

const confirming = ref(false)
const cleared = ref(false)

function confirmClear() {
  clearAllProgress()
  confirming.value = false
  cleared.value = true
}

const themes: { value: Theme; label: string }[] = [
  { value: 'light', label: '亮色' },
  { value: 'dark', label: '暗色' },
  { value: 'contrast', label: '高對比' },
]
</script>

<template>
  <div class="page">
    <header class="page-header">
      <RouterLink class="btn" :to="{ name: 'home' }" aria-label="返回首頁">
        <span aria-hidden="true">←</span><span class="back-text">首頁</span>
      </RouterLink>
      <h1>設定</h1>
      <ThemeToggle />
    </header>

    <main>
      <section class="panel" aria-labelledby="game-settings">
        <h2 id="game-settings">遊戲</h2>
        <label class="option">
          <input
            type="checkbox"
            :checked="settings.requireMarkingEmptyCells"
            @change="
              updateSettings({
                requireMarkingEmptyCells: ($event.target as HTMLInputElement).checked,
              })
            "
          />
          <span>
            必須標記所有空白格才算完成
            <small>從下一局開始生效；進行中的關卡維持原本規則。</small>
          </span>
        </label>
        <label class="option">
          <input
            type="checkbox"
            :checked="settings.showTimer"
            @change="updateSettings({ showTimer: ($event.target as HTMLInputElement).checked })"
          />
          <span>
            顯示計時器
            <small>關閉後仍會記錄最佳時間。</small>
          </span>
        </label>
        <label class="option">
          <input
            type="checkbox"
            :checked="settings.soundEnabled"
            @change="updateSettings({ soundEnabled: ($event.target as HTMLInputElement).checked })"
          />
          <span>
            音效
            <small>填格、清除與完成時播放簡短音效。</small>
          </span>
        </label>
      </section>

      <section class="panel" aria-labelledby="look-settings">
        <h2 id="look-settings">外觀</h2>
        <fieldset class="themes">
          <legend>主題</legend>
          <label v-for="t in themes" :key="t.value" class="option inline">
            <input
              type="radio"
              name="theme"
              :value="t.value"
              :checked="settings.theme === t.value"
              @change="updateSettings({ theme: t.value })"
            />
            <span>{{ t.label }}</span>
          </label>
        </fieldset>
      </section>

      <section class="panel" aria-labelledby="data-settings">
        <h2 id="data-settings">資料</h2>
        <p class="muted">
          已完成 {{ completedCount }} 關，{{ Object.keys(progress).length }} 關有未完成的進度。
          資料只存在這個瀏覽器中。
        </p>
        <div v-if="!confirming">
          <button
            type="button"
            class="btn danger"
            @click="((confirming = true), (cleared = false))"
          >
            清除所有進度
          </button>
        </div>
        <div v-else class="confirm" role="alertdialog" aria-labelledby="confirm-text">
          <p id="confirm-text">確定要清除所有完成紀錄與存檔嗎？此動作無法復原，設定會保留。</p>
          <button type="button" class="btn danger" @click="confirmClear">確定清除</button>
          <button type="button" class="btn" @click="confirming = false">取消</button>
        </div>
        <p v-if="cleared" class="done" role="status">已清除所有進度。</p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 640px;
  margin: 0 auto;
  padding: 0.75rem 1rem 2rem;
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

.panel {
  margin-top: 1rem;
  padding: 0.75rem 1rem 1rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
}

h2 {
  margin: 0 0 0.5rem;
  font-size: 1.05rem;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.4rem 0;
  cursor: pointer;
}

.option.inline {
  display: inline-flex;
  margin-right: 1.25rem;
}

.option input {
  width: 1.15rem;
  height: 1.15rem;
  margin-top: 0.2rem;
  accent-color: var(--accent);
}

.option small {
  display: block;
  color: var(--muted);
  font-size: 0.85rem;
}

.themes {
  margin: 0;
  padding: 0;
  border: 0;
}

.themes legend {
  padding: 0;
  margin-bottom: 0.25rem;
}

.muted {
  color: var(--muted);
  margin-top: 0;
}

.confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.confirm p {
  flex-basis: 100%;
  margin: 0;
}

.danger {
  border-color: var(--danger);
  color: var(--danger);
}

.done {
  color: var(--success);
}

@media (max-width: 480px) {
  .back-text {
    display: none;
  }
}
</style>
