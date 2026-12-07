import { createRouter, createWebHistory } from 'vue-router'
import AchievementsView from '@/views/AchievementsView.vue'
import ChallengeView from '@/views/ChallengeView.vue'
import CustomPlayView from '@/views/CustomPlayView.vue'
import DailyView from '@/views/DailyView.vue'
import EditorListView from '@/views/EditorListView.vue'
import EditorView from '@/views/EditorView.vue'
import EndlessView from '@/views/EndlessView.vue'
import GameView from '@/views/GameView.vue'
import HomeView from '@/views/HomeView.vue'
import LevelSelectView from '@/views/LevelSelectView.vue'
import RandomPlayView from '@/views/RandomPlayView.vue'
import RandomView from '@/views/RandomView.vue'
import SettingsView from '@/views/SettingsView.vue'
import SolveView from '@/views/SolveView.vue'
import TimedView from '@/views/TimedView.vue'
import SharedPlayView from '@/views/SharedPlayView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/levels', name: 'levels', component: LevelSelectView },
  { path: '/settings', name: 'settings', component: SettingsView },
  { path: '/daily', name: 'daily', component: DailyView },
  { path: '/random', name: 'random', component: RandomView },
  { path: '/challenge', name: 'challenge', component: ChallengeView },
  { path: '/achievements', name: 'achievements', component: AchievementsView },
  { path: '/endless', name: 'endless', component: EndlessView },
  { path: '/timed/:size/:seed', name: 'timed', component: TimedView, props: true },
  { path: '/random/:size/:seed', name: 'random-play', component: RandomPlayView, props: true },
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

export default router
