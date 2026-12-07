import { readonly, ref } from 'vue'

/** The browser's install prompt event (not yet in TypeScript's DOM types). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const installed = ref(false)

/** Register the service worker (production builds only) and listen for the install prompt. */
export function setupPwa() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (event) => {
    // Keep the event so the app can offer its own "install" button.
    event.preventDefault()
    deferredPrompt.value = event as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installed.value = true
    deferredPrompt.value = null
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
        // Offline support is optional; the game works without it.
      })
    })
  }
}

/** Whether the browser offered installation, and a way to show its prompt. */
export function useInstallPrompt() {
  async function install() {
    const event = deferredPrompt.value
    if (!event) return
    deferredPrompt.value = null
    await event.prompt()
    if ((await event.userChoice).outcome === 'accepted') installed.value = true
  }
  return { canInstall: readonly(deferredPrompt), installed: readonly(installed), install }
}
