import { loadEtcherPuzzles } from '@/data/puzzles'
import { createRouter, createWebHistory } from 'vue-router'
import AchievementsView from '@/views/AchievementsView.vue'
import CustomPlayView from '@/views/CustomPlayView.vue'
import EditorListView from '@/views/EditorListView.vue'
import EditorView from '@/views/EditorView.vue'
import GameView from '@/views/GameView.vue'
import HomeView from '@/views/HomeView.vue'
import LevelSelectView from '@/views/LevelSelectView.vue'
import SettingsView from '@/views/SettingsView.vue'
import SolveView from '@/views/SolveView.vue'
import SharedPlayView from '@/views/SharedPlayView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/levels', name: 'levels', component: LevelSelectView },
  { path: '/settings', name: 'settings', component: SettingsView },
  { path: '/achievements', name: 'achievements', component: AchievementsView },
  { path: '/play/:id', name: 'game', component: GameView, props: true },
  { path: '/editor', name: 'editor-list', component: EditorListView },
  { path: '/editor/:id', name: 'editor', component: EditorView, props: true },
  { path: '/editor/:id/play', name: 'custom-play', component: CustomPlayView, props: true },
  { path: '/shared/:code', name: 'shared', component: SharedPlayView, props: true },
  { path: '/solve/:source/:id', name: 'solve', component: SolveView, props: true },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // New pages start at the top; back/forward returns to where the player was.
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

// The imported puzzle library is a separate chunk. Pages that list or look up levels wait for
// it; if it cannot be fetched, the built-in puzzles stay playable and the next visit retries.
router.beforeEach(async (to) => {
  if (to.name === 'settings') return
  try {
    await loadEtcherPuzzles()
  } catch (error) {
    console.error('Could not load the puzzle library', error)
  }
})

export default router
