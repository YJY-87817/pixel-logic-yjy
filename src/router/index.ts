import { createRouter, createWebHistory } from 'vue-router'
import GameView from '@/views/GameView.vue'
import HomeView from '@/views/HomeView.vue'
import LevelSelectView from '@/views/LevelSelectView.vue'
import SettingsView from '@/views/SettingsView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/levels', name: 'levels', component: LevelSelectView },
  { path: '/settings', name: 'settings', component: SettingsView },
  { path: '/play/:id', name: 'game', component: GameView, props: true },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
