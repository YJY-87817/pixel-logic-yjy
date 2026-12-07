import { onScopeDispose, ref } from 'vue'
import { checkUniqueness, type UniquenessReport } from '@/algorithms/uniqueness'

/**
 * Debounced uniqueness check. Uses a Web Worker when available, and starts a fresh worker
 * for each check so an outdated, slow search is simply stopped.
 */
export function useUniquenessCheck(delayMs = 300) {
  const report = ref<UniquenessReport | null>(null)
  const checking = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let worker: Worker | undefined
  let requestId = 0

  function stopWorker() {
    worker?.terminate()
    worker = undefined
  }

  function run(solution: boolean[][]) {
    const id = ++requestId
    if (typeof Worker === 'undefined') {
      report.value = checkUniqueness(solution)
      checking.value = false
      return
    }
    stopWorker()
    worker = new Worker(new URL('../workers/uniqueness.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.onmessage = (event: MessageEvent<{ id: number; report: UniquenessReport }>) => {
      if (event.data.id !== id) return
      report.value = event.data.report
      checking.value = false
      stopWorker()
    }
    worker.onerror = () => {
      // Fall back to checking here if the worker cannot start.
      stopWorker()
      if (id === requestId) {
        report.value = checkUniqueness(solution)
        checking.value = false
      }
    }
    worker.postMessage({ id, solution })
  }

  /** Check a drawing after a short pause, so a drag is checked once, not per cell. */
  function schedule(solution: boolean[][]) {
    checking.value = true
    clearTimeout(timer)
    timer = setTimeout(() => run(solution), delayMs)
  }

  /** Check right away (e.g. when the editor opens). */
  function checkNow(solution: boolean[][]) {
    clearTimeout(timer)
    checking.value = true
    run(solution)
  }

  onScopeDispose(() => {
    clearTimeout(timer)
    stopWorker()
  })

  return { report, checking, schedule, checkNow }
}
