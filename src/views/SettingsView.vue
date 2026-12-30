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
  <div class="page settings-page">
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

      <section class="panel" aria-labelledby="credits">
        <h2 id="credits">題目來源</h2>
        <!-- Required by the licence of one puzzle; name no puzzle title or id, to avoid spoilers. -->
        <p class="muted">
          部分關卡取自
          <a
            href="https://github.com/emacsmirror/nonogram"
            target="_blank"
            rel="noopener noreferrer"
          >
            emacsmirror/nonogram</a
          >：Andros Fenollosa 的題目（CC0-1.0），以及一題 Jan Wolter 的作品（© Copyright 2004 by Jan
          Wolter）。
        </p>
        <p class="muted">
          部分關卡取自
          <a
            href="https://github.com/PogostixWithAnX/PogoPicross"
            target="_blank"
            rel="noopener noreferrer"
            >PogoPicross</a
          >（CC0-1.0）。
        </p>
        <p class="muted">
          部分關卡改作自
          <a
            href="https://github.com/halfmage/pixelarticons"
            target="_blank"
            rel="noopener noreferrer"
            >Pixelarticons</a
          >（MIT License）。
        </p>
        <details class="muted">
          <summary>MIT License 全文</summary>
          <p lang="en">
            MIT License Copyright (c) 2019 Gerrit Halfmann Permission is hereby granted, free of
            charge, to any person obtaining a copy of this software and associated documentation
            files (the "Software"), to deal in the Software without restriction, including without
            limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
            and/or sell copies of the Software, and to permit persons to whom the Software is
            furnished to do so, subject to the following conditions: The above copyright notice and
            this permission notice shall be included in all copies or substantial portions of the
            Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
            PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
            HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
            CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
            THE USE OR OTHER DEALINGS IN THE SOFTWARE.
          </p>
        </details>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 720px;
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

.panel {
  margin-top: 0.9rem;
  padding: 1.1rem 1.25rem 1.25rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

h2 {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 0.8rem;
  font-size: 1.05rem;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.65rem 0;
  border-top: 1px solid var(--line);
  cursor: pointer;
}

.option:first-of-type {
  border-top: 0;
}

.option.inline {
  display: inline-flex;
  margin-right: 1rem;
  border-top: 0;
}

.option input {
  flex: 0 0 auto;
  width: 1.2rem;
  height: 1.2rem;
  margin-top: 0.2rem;
  accent-color: var(--accent);
}

.option span {
  min-width: 0;
  font-weight: 600;
}

.option small {
  display: block;
  margin-top: 0.12rem;
  color: var(--muted);
  font-size: 0.8rem;
  font-weight: 400;
}

.themes {
  margin: 0;
  padding: 0;
  border: 0;
}

.themes legend {
  padding: 0;
  margin-bottom: 0.25rem;
  color: var(--muted);
  font-size: 0.82rem;
}

.muted {
  margin-top: 0;
  color: var(--muted);
  font-size: 0.88rem;
}

.confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.85rem;
  border: 1px solid color-mix(in srgb, var(--danger) 40%, var(--line));
  border-radius: 0.85rem;
  background: color-mix(in srgb, var(--danger) 6%, var(--surface));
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
  font-weight: 700;
}

@media (max-width: 480px) {
  .page {
    padding: 0.75rem 0.75rem 2rem;
  }

  .back-text {
    display: none;
  }

  .panel {
    padding: 0.9rem 1rem 1rem;
  }
}
</style>
