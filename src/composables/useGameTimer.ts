import { getCurrentScope, onScopeDispose, readonly, ref } from 'vue'

/** mm:ss, or h:mm:ss from one hour. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`
}

/**
 * Elapsed-seconds timer. Time is measured from `Date.now()` rather than by counting
 * ticks, so a throttled background tab does not make it drift.
 */
export function useGameTimer(initialSeconds = 0) {
  const elapsedSeconds = ref(Math.max(0, Math.floor(initialSeconds)))
  const running = ref(false)
  let startedAt = 0
  let accumulatedMs = elapsedSeconds.value * 1000
  let intervalId: ReturnType<typeof setInterval> | undefined

  const update = () => {
    elapsedSeconds.value = Math.floor((accumulatedMs + Date.now() - startedAt) / 1000)
  }

  function start() {
    if (running.value) return
    running.value = true
    startedAt = Date.now()
    intervalId = setInterval(update, 250)
  }

  function stop() {
    if (!running.value) return
    clearInterval(intervalId)
    accumulatedMs += Date.now() - startedAt
    elapsedSeconds.value = Math.floor(accumulatedMs / 1000)
    running.value = false
  }

  function reset() {
    clearInterval(intervalId)
    running.value = false
    accumulatedMs = 0
    elapsedSeconds.value = 0
  }

  if (getCurrentScope()) onScopeDispose(() => clearInterval(intervalId))

  return {
    elapsedSeconds: readonly(elapsedSeconds),
    running: readonly(running),
    start,
    stop,
    reset,
  }
}
