import { checkUniqueness } from '@/algorithms/uniqueness'

/** Runs uniqueness checks off the main thread so drawing stays smooth. */
self.onmessage = (event: MessageEvent<{ id: number; solution: boolean[][] }>) => {
  const { id, solution } = event.data
  self.postMessage({ id, report: checkUniqueness(solution) })
}
