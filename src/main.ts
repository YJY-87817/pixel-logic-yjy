import { createApp } from 'vue'
import App from './App.vue'
import { useTheme } from './composables/useTheme'
import { setupPwa } from './pwa'
import router from './router'
import './styles/main.css'

// Apply the theme before mounting so the first paint already uses it.
useTheme().applyTheme()

createApp(App).use(router).mount('#app')
setupPwa()
