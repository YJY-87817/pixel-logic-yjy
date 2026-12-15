<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { dateKey } from '@/algorithms/daily'
import { findStartPuzzle } from '@/algorithms/progression'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useAchievements } from '@/composables/useAchievements'
import { useInstallPrompt } from '@/pwa'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'

const { records, continuePuzzleId, completedCount, daily, dailyStreaks } = useProgress()

const { achievements, unlockedCount } = useAchievements()
const { canInstall, install } = useInstallPrompt()
const today = dateKey()
const dailyDone = computed(() => daily.value[today] !== undefined)
const streak = computed(() => dailyStreaks(today))

const startId = computed(() => findStartPuzzle(puzzles, records.value)?.id)
const continueNumber = computed(() => puzzles.findIndex((p) => p.id === continuePuzzleId.value) + 1)
const progressPercent = computed(() =>
  puzzles.length ? Math.round((completedCount.value / puzzles.length) * 100) : 0,
)
</script>

<template>
  <div class="home">
    <header class="home-header">
      <div class="brand-lockup" role="img" aria-label="Pixel Logic 數織遊戲">
        <span class="brand-mark" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
        </span>
        <span class="brand-name">PIXEL LOGIC <small>NONOGRAM STUDIO</small></span>
      </div>
      <ThemeToggle />
    </header>

    <main class="home-main">
      <section class="hero" aria-labelledby="home-title">
        <div class="hero-copy">
          <p class="eyebrow">NONOGRAM · 邏輯像素解謎</p>
          <h1 id="home-title">Pixel <span>Logic</span></h1>
          <p class="tagline">讀懂數字提示，讓隱藏圖案一格一格浮現。</p>
          <div class="hero-notes">
            <span><i aria-hidden="true">✓</i> 唯一解題目</span>
            <span><i aria-hidden="true">✓</i> 自動保存進度</span>
            <span><i aria-hidden="true">✓</i> 支援離線遊玩</span>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="art-caption">LOGIC IN EVERY PIXEL</div>
          <div class="mini-board">
            <span
              v-for="cell in 25"
              :key="cell"
              :class="{
                filled: [2, 4, 6, 7, 8, 10, 12, 13, 14, 16, 18, 20, 22, 24].includes(cell),
              }"
            ></span>
          </div>
          <span class="art-spark spark-one">✦</span>
          <span class="art-spark spark-two">✳</span>
        </div>
      </section>

      <section class="overview" aria-label="遊戲進度摘要">
        <div class="progress-card">
          <div class="stat-heading">
            <span>關卡進度</span>
            <strong>已完成 {{ completedCount }} / {{ puzzles.length }}</strong>
          </div>
          <div
            class="progress-track"
            role="progressbar"
            aria-label="已完成關卡"
            :aria-valuenow="completedCount"
            :aria-valuemin="0"
            :aria-valuemax="puzzles.length"
          >
            <span :style="{ width: progressPercent + '%' }"></span>
          </div>
          <p>{{ progressPercent }}% 已完成，繼續累積你的解謎紀錄。</p>
        </div>
        <div class="streak-card">
          <span class="streak-icon" aria-hidden="true">✦</span>
          <div>
            <span class="stat-label">每日挑戰連續天數</span>
            <strong>{{ streak.current }} <small>天</small></strong>
            <p v-if="dailyDone">
              今天已完成 ✓ · 每日挑戰連續 {{ streak.current }} 天
              <template v-if="streak.best > streak.current">
                · 最長紀錄 {{ streak.best }} 天
              </template>
            </p>
            <p v-else-if="streak.best > streak.current">最長紀錄 {{ streak.best }} 天</p>
            <p v-else>每天解一題，保持手感。</p>
          </div>
        </div>
      </section>

      <section class="play-section" aria-labelledby="play-heading">
        <div class="section-heading">
          <div>
            <p class="eyebrow">PICK YOUR PUZZLE</p>
            <h2 id="play-heading">開始解謎</h2>
          </div>
          <span class="section-count">{{ puzzles.length }} LEVELS</span>
        </div>

        <nav class="menu" aria-label="主選單">
          <RouterLink
            v-if="continuePuzzleId"
            class="btn menu-link menu-featured"
            data-icon="continue"
            :to="{ name: 'game', params: { id: continuePuzzleId } }"
          >
            <span class="menu-copy" data-description="回到上次中斷的進度">
              <strong>繼續遊戲（關卡 {{ continueNumber }}）</strong>
            </span>
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink
            v-if="startId"
            class="btn menu-link"
            :class="{ 'menu-featured': !continuePuzzleId }"
            data-icon="play"
            :to="{ name: 'game', params: { id: startId } }"
          >
            <span class="menu-copy" data-description="從尚未完成的關卡開始">
              <strong>開始遊戲</strong>
            </span>
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink
            class="btn menu-link"
            data-icon="daily"
            :class="{ 'menu-daily': dailyDone }"
            :to="{ name: 'daily' }"
          >
            <span
              class="menu-copy"
              :data-description="dailyDone ? '今天已完成 ✓' : '每天一題，挑戰連續紀錄'"
            >
              <strong>每日挑戰</strong>
            </span>
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink class="btn menu-link" data-icon="levels" :to="{ name: 'levels' }">
            <span class="menu-copy" :data-description="`依棋盤尺寸探索 ${puzzles.length} 道題目`"
              ><strong>關卡選擇</strong></span
            >
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink class="btn menu-link" data-icon="random" :to="{ name: 'random' }">
            <span class="menu-copy" data-description="每次生成不同的唯一解"
              ><strong>隨機題目</strong></span
            >
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink class="btn menu-link" data-icon="challenge" :to="{ name: 'challenge' }">
            <span class="menu-copy" data-description="無盡與限時玩法"
              ><strong>挑戰模式</strong></span
            >
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink class="btn menu-link" data-icon="editor" :to="{ name: 'editor-list' }">
            <span class="menu-copy" data-description="設計自己的數織題目"
              ><strong>關卡編輯器</strong></span
            >
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink
            class="btn menu-link compact-link"
            data-icon="achievements"
            :to="{ name: 'achievements' }"
          >
            <span class="menu-copy" data-description="探索並解鎖遊戲目標">
              <strong>成就（{{ unlockedCount }} / {{ achievements.length }}）</strong>
            </span>
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <RouterLink
            class="btn menu-link compact-link"
            data-icon="settings"
            :to="{ name: 'settings' }"
          >
            <span class="menu-copy" data-description="外觀與遊戲偏好">
              <strong>設定</strong>
            </span>
            <span class="menu-arrow" aria-hidden="true"></span>
          </RouterLink>
          <button
            v-if="canInstall"
            type="button"
            class="btn menu-link install-link"
            data-icon="install"
            @click="install"
          >
            <span class="menu-copy">
              <strong>安裝 App</strong>
              <small>加入主畫面，支援離線遊玩</small>
            </span>
            <span class="menu-arrow" aria-hidden="true">↓</span>
          </button>
        </nav>
      </section>

      <footer class="home-footer">
        PIXEL LOGIC <span>·</span> THINK IN CLUES, REVEAL THE PIXELS.
      </footer>
    </main>
  </div>
</template>

<style scoped>
.home {
  width: min(100% - 2rem, 1020px);
  margin: 0 auto;
  padding: 1rem 0 2.5rem;
}

.home-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.25rem;
  margin-bottom: 1rem;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.brand-mark {
  display: grid;
  grid-template-columns: repeat(3, 5px);
  gap: 3px;
  padding: 0.55rem;
  border-radius: 0.7rem;
  background: var(--accent);
  box-shadow: 0 5px 14px color-mix(in srgb, var(--accent) 25%, transparent);
}

.brand-mark i {
  width: 5px;
  height: 5px;
  border-radius: 1px;
  background: var(--accent-text);
}

.brand-mark i:nth-child(2),
.brand-mark i:nth-child(4),
.brand-mark i:nth-child(8) {
  opacity: 0.42;
}

.brand-name {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.12em;
}

.brand-name small {
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(210px, 0.7fr);
  align-items: center;
  gap: 1.5rem;
  min-height: 245px;
  padding: clamp(1.5rem, 4vw, 2.75rem);
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 1.6rem;
  background:
    radial-gradient(
      circle at 86% 25%,
      color-mix(in srgb, var(--accent) 13%, transparent),
      transparent 16rem
    ),
    var(--surface);
  box-shadow: var(--shadow-floating);
}

.hero-copy {
  position: relative;
  z-index: 1;
}

.eyebrow {
  margin: 0 0 0.55rem;
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.16em;
}

h1 {
  margin: 0;
  font-size: clamp(2.25rem, 6vw, 3.7rem);
  font-weight: 900;
  letter-spacing: -0.055em;
  line-height: 1.08;
}

h1 span {
  color: var(--accent);
}

.tagline {
  max-width: 30rem;
  margin: 0.8rem 0 1.1rem;
  color: var(--muted);
  font-size: 1.05rem;
}

.hero-notes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1rem;
  color: var(--muted);
  font-size: 0.78rem;
}

.hero-notes span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.hero-notes i {
  color: var(--success);
  font-style: normal;
  font-weight: 900;
}

.hero-art {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding: 1rem;
}

.art-caption {
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.mini-board {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  width: min(100%, 190px);
  padding: 0.65rem;
  transform: rotate(4deg);
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--surface-soft);
  box-shadow: var(--shadow-card);
}

.mini-board span {
  aspect-ratio: 1;
  border-radius: 3px;
  background: var(--line);
}

.mini-board span.filled {
  background: var(--accent);
}

.art-spark {
  position: absolute;
  color: var(--accent);
  font-size: 1.5rem;
}

.spark-one {
  top: 0.25rem;
  right: 0.5rem;
}

.spark-two {
  bottom: 0.5rem;
  left: 0.15rem;
  font-size: 1.1rem;
}

.overview {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(220px, 0.8fr);
  gap: 0.8rem;
  margin: 1rem 0 2rem;
}

.progress-card,
.streak-card {
  min-width: 0;
  padding: 1.1rem 1.25rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.stat-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.85rem;
  font-weight: 700;
}

.stat-heading strong {
  font-size: 1.35rem;
  font-variant-numeric: tabular-nums;
}

.stat-heading small,
.streak-card strong small {
  color: var(--muted);
  font-size: 0.75rem;
}

.progress-track {
  height: 0.55rem;
  margin-top: 0.65rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-soft);
}

.progress-track span {
  display: block;
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 50%, #67c8b4));
  transition: width 250ms ease;
}

.progress-card p,
.streak-card p {
  margin: 0.55rem 0 0;
  color: var(--muted);
  font-size: 0.75rem;
}

.streak-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.streak-icon {
  display: grid;
  flex: 0 0 2.8rem;
  width: 2.8rem;
  height: 2.8rem;
  place-items: center;
  border-radius: 0.9rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.35rem;
}

.stat-label {
  display: block;
  color: var(--muted);
  font-size: 0.72rem;
}

.streak-card strong {
  font-size: 1.35rem;
  line-height: 1.2;
}

.play-section {
  padding: 0 0.1rem;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.8rem;
}

.section-heading .eyebrow {
  margin-bottom: 0.1rem;
  font-size: 0.7rem;
}

.section-heading h2 {
  margin: 0;
  font-size: 1.45rem;
  letter-spacing: -0.03em;
}

.section-count {
  padding: 0.3rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.menu {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}

.menu .btn.menu-link {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
  min-width: 0;
  min-height: 4.6rem;
  padding: 0.8rem 1rem;
  border-radius: 1rem;
  text-align: left;
}

.menu-link::before {
  display: grid;
  flex: 0 0 2.45rem;
  width: 2.45rem;
  height: 2.45rem;
  place-items: center;
  border-radius: 0.8rem;
  background: var(--surface-soft);
  color: var(--accent);
  font-size: 1.05rem;
  content: '◇';
}

.menu-link[data-icon='continue']::before,
.menu-link[data-icon='play']::before {
  background: color-mix(in srgb, var(--accent) 15%, var(--surface));
  content: '▶';
}

.menu-link[data-icon='daily']::before {
  content: '✦';
}

.menu-link[data-icon='levels']::before {
  content: '▦';
}

.menu-link[data-icon='random']::before {
  content: '⤨';
}

.menu-link[data-icon='challenge']::before {
  content: '◷';
}

.menu-link[data-icon='editor']::before {
  content: '✎';
}

.menu-link[data-icon='achievements']::before {
  content: '★';
}

.menu-link[data-icon='settings']::before {
  content: '⚙';
}

.menu-link[data-icon='install']::before {
  content: '↓';
}

.menu-copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 0.12rem;
}

.menu-copy strong {
  font-size: 0.9rem;
}

.menu-copy::after {
  display: block;
  overflow: hidden;
  content: attr(data-description);
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-arrow {
  color: var(--muted);
  font-size: 1.1rem;
}

.menu-arrow::before {
  content: '→';
}

.menu .menu-featured {
  grid-column: 1 / -1;
  min-height: 5.2rem;
  border-color: var(--accent);
  background: var(--accent);
  color: var(--accent-text);
  box-shadow: 0 9px 22px color-mix(in srgb, var(--accent) 22%, transparent);
}

.menu .menu-featured::before {
  background: rgb(255 255 255 / 17%);
  color: inherit;
}

.menu .menu-featured .menu-copy::after,
.menu .menu-featured .menu-arrow::before {
  color: color-mix(in srgb, var(--accent-text) 75%, transparent);
}

.menu .menu-featured:hover:not(:disabled) {
  background: var(--accent);
  filter: brightness(1.06);
}

.menu .menu-daily {
  border-color: color-mix(in srgb, var(--success) 32%, var(--line));
}

.menu .menu-daily::before {
  background: color-mix(in srgb, var(--success) 12%, var(--surface));
  color: var(--success);
}

.home-footer {
  margin-top: 2.25rem;
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-align: center;
}

.home-footer span {
  padding: 0 0.35rem;
  color: var(--accent);
}

@media (max-width: 640px) {
  .home {
    width: min(100% - 1.25rem, 520px);
    padding-top: 0.6rem;
  }

  .hero {
    grid-template-columns: 1fr;
    gap: 0.25rem;
    padding: 1.5rem;
  }

  .hero-art {
    display: none;
  }

  .overview {
    grid-template-columns: 1fr;
  }

  .menu {
    grid-template-columns: 1fr 1fr;
    gap: 0.55rem;
  }

  .menu .btn.menu-link {
    min-height: 4.5rem;
    gap: 0.5rem;
    padding: 0.65rem;
  }

  .menu-link::before {
    flex-basis: 2rem;
    width: 2rem;
    height: 2rem;
    font-size: 0.9rem;
  }

  .menu-copy strong {
    font-size: 0.8rem;
  }

  .menu-copy::after {
    font-size: 0.7rem;
  }

  .compact-link {
    min-height: 4rem !important;
  }
}

@media (max-width: 390px) {
  .menu {
    grid-template-columns: 1fr;
  }

  .menu .menu-featured {
    min-height: 4.7rem;
  }
}
</style>
