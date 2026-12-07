import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { encodeShareCode, truncateTitle } from '@/algorithms/shareCode'
import GameBoard from '@/components/GameBoard.vue'
import { useNonogram } from '@/composables/useNonogram'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { parsePuzzleSource } from '@/data/puzzleLoader'
import { getPuzzleById } from '@/data/puzzles'
import router, { routes } from '@/router'
import GameView from '@/views/GameView.vue'
import TimedView from '@/views/TimedView.vue'

async function mountAt(component: Parameters<typeof mount>[0], path: string, props = {}) {
  const r = createRouter({ history: createMemoryHistory(), routes })
  await r.push(path)
  const w = mount(component, { props, global: { plugins: [r] } })
  await flushPromises()
  return w
}
type Wrapper = Awaited<ReturnType<typeof mountAt>>
async function tap(w: Wrapper, r: number, c: number) {
  await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
  window.dispatchEvent(new MouseEvent('pointerup'))
  await w.vm.$nextTick()
}
function setVisibility(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('router scrolling', () => {
  it('starts new pages at the top and restores back/forward positions', () => {
    const behavior = router.options.scrollBehavior!
    const route = router.resolve('/levels') as unknown as Parameters<typeof behavior>[0]
    expect(behavior(route, route, null)).toEqual({ top: 0 })
    expect(behavior(route, route, { left: 0, top: 300 })).toEqual({ left: 0, top: 300 })
  })
})

describe('win rule per game', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('keeps the rule a saved game started with when the setting changes', async () => {
    const w = await mountAt(GameView, '/play/p01', { id: 'p01' })
    await tap(w, 1, 0)
    w.unmount()

    useSettings().updateSettings({ requireMarkingEmptyCells: true })
    const resumed = await mountAt(GameView, '/play/p01', { id: 'p01' })
    expect(resumed.text()).not.toContain('需標記空白格')
    for (const [r, row] of getPuzzleById('p01')!.solution.entries()) {
      for (const [c, filled] of row.entries()) {
        if (filled && !resumed.get(`[data-row="${r}"][data-col="${c}"]`).classes('filled')) {
          await tap(resumed, r, c)
        }
      }
    }
    // Solved without marking empty cells: the old rule still applies.
    expect(resumed.find('#result-title').exists()).toBe(true)
  })

  it('stores the mark-all rule with games that start with it', async () => {
    useSettings().updateSettings({ requireMarkingEmptyCells: true })
    const w = await mountAt(GameView, '/play/p01', { id: 'p01' })
    expect(w.text()).toContain('需標記空白格')
    await tap(w, 1, 0)
    expect(useProgress().progress.value.p01?.requireMarkingEmptyCells).toBe(true)
    useSettings().updateSettings({ requireMarkingEmptyCells: false })
    w.unmount()
    const resumed = await mountAt(GameView, '/play/p01', { id: 'p01' })
    expect(resumed.text()).toContain('需標記空白格')
  })
})

describe('replays do not count again', () => {
  it('ignores a recently counted random seed', () => {
    const { recordRandomCompletion, randomStats } = useProgress()
    expect(recordRandomCompletion(5, 30, 0, 'random-5-9', 9).repeated).toBe(false)
    const again = recordRandomCompletion(5, 3, 0, 'random-5-9', 9)
    expect(again.repeated).toBe(true)
    expect(randomStats.value[5]).toMatchObject({ completed: 1, bestSeconds: 30 })
    recordRandomCompletion(5, 20, 0, 'random-5-10', 10)
    expect(randomStats.value[5]).toMatchObject({ completed: 2, bestSeconds: 20 })
  })

  it('offers no replay after a timed success', async () => {
    const { generateRandomPuzzle } = await import('@/algorithms/puzzleGenerator')
    const w = await mountAt(TimedView, '/timed/5/7', { size: '5', seed: '7' })
    for (const [r, row] of generateRandomPuzzle({ size: 5, seed: 7 }).solution.entries()) {
      for (const [c, filled] of row.entries()) if (filled) await tap(w, r, c)
    }
    expect(w.text()).toContain('挑戰成功')
    expect(w.findAll('button').some((b) => b.text() === '再玩一次')).toBe(false)
    w.unmount()
  })
})

describe('share titles', () => {
  it('never splits an emoji', () => {
    const title = '貓'.repeat(29) + '🐱🐶'
    expect(truncateTitle(title)).toBe('貓'.repeat(29) + '🐱')
    expect(encodeShareCode({ title, solution: [[true]] })).not.toContain('=')
  })
})

describe('timer pauses while the page is hidden', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    setVisibility('visible')
    vi.useRealTimers()
  })

  it('pauses and resumes in useNonogram', () => {
    const puzzle = parsePuzzleSource({
      id: 't',
      title: 'T',
      difficulty: 'easy',
      rows: ['#.', '.#'],
    })
    const game = useNonogram(puzzle)
    expect(game.pauseTimer()).toBe(false)
    game.applyAction(0, 0, 'fill')
    vi.advanceTimersByTime(2000)
    expect(game.pauseTimer()).toBe(true)
    vi.advanceTimersByTime(10000)
    game.resumeTimer()
    vi.advanceTimersByTime(1000)
    expect(game.elapsedSeconds.value).toBe(3)
  })

  it('does not count time away from the page', async () => {
    const w = await mountAt(GameView, '/play/p01', { id: 'p01' })
    await tap(w, 1, 0)
    vi.advanceTimersByTime(4000)
    setVisibility('hidden')
    expect(useProgress().progress.value.p01!.elapsedSeconds).toBe(4)
    vi.advanceTimersByTime(60000)
    setVisibility('visible')
    vi.advanceTimersByTime(2000)
    await w.vm.$nextTick()
    expect(w.get('.timer').text()).toBe('00:06')
    w.unmount()
  })
})

describe('M key in move mode', () => {
  it('leaves move mode when switching the paint tool', async () => {
    const w = await mountAt(GameView, '/play/p01', { id: 'p01' })
    w.findComponent(GameBoard).vm.$emit('oversized', true)
    await w.vm.$nextTick()
    await w
      .findAll('button')
      .find((b) => b.text().includes('移動'))!
      .trigger('click')
    expect(w.get('.cells').classes()).toContain('panning')
    await w.get('[data-row="0"][data-col="0"]').trigger('keydown', { key: 'm' })
    expect(w.get('.cells').classes()).not.toContain('panning')
    w.unmount()
  })
})
