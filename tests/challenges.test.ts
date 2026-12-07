import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { endlessPuzzle, endlessSize, TIME_LIMITS } from '@/algorithms/challenges'
import { generateRandomPuzzle } from '@/algorithms/puzzleGenerator'
import { parseData } from '@/composables/useGameStorage'
import { useChallenges } from '@/composables/useChallenges'
import { routes } from '@/router'
import ChallengeView from '@/views/ChallengeView.vue'
import EndlessView from '@/views/EndlessView.vue'
import TimedView from '@/views/TimedView.vue'
import type { Solution } from '@/types/game'

async function mountAt(component: Parameters<typeof mount>[0], path: string, props = {}) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const w = mount(component, { props, global: { plugins: [router] } })
  await flushPromises()
  return w
}

async function solve(w: Awaited<ReturnType<typeof mountAt>>, solution: Solution) {
  for (const [r, row] of solution.entries()) {
    for (const [c, filled] of row.entries()) {
      if (!filled) continue
      await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
      window.dispatchEvent(new MouseEvent('pointerup'))
    }
  }
  await w.vm.$nextTick()
}

describe('endless helpers', () => {
  it('cycles sizes 5, 10, 15 and gives each run its own puzzles', () => {
    expect([0, 1, 2, 3, 4].map(endlessSize)).toEqual([5, 10, 15, 5, 10])
    expect(endlessPuzzle(1, 0)).toEqual(endlessPuzzle(1, 0))
    expect(endlessPuzzle(1, 0).solution).not.toEqual(endlessPuzzle(2, 0).solution)
    expect(endlessPuzzle(1, 4).width).toBe(10)
  })
})

describe('useChallenges', () => {
  it('counts endless solves once, keeps the best run, and ends runs', () => {
    const c = useChallenges()
    const run = c.currentRun()
    expect(run.index).toBe(0)
    expect(c.recordEndlessSolve(run.seed, 0)).toEqual({ solved: 1, isNewBest: true })
    expect(c.recordEndlessSolve(run.seed, 0).solved).toBe(1) // stale page
    c.recordEndlessSolve(run.seed, 1)
    expect(c.endless.value).toMatchObject({ solved: 2, best: 2 })
    c.endRun()
    const next = c.currentRun()
    expect(next.index).toBe(0)
    expect(c.recordEndlessSolve(next.seed, 0).isNewBest).toBe(false)
    expect(c.endless.value.best).toBe(2)
  })

  it('counts timed attempts when they start and successes with best times', () => {
    const c = useChallenges()
    c.startTimed(5)
    c.startTimed(5)
    expect(c.recordTimedSuccess(5, 50)).toEqual({ isNewBest: false, bestSeconds: 50 })
    expect(c.stats(5)).toEqual({ attempts: 2, successes: 1, bestSeconds: 50 })
    expect(c.stats(10)).toEqual({ attempts: 0, successes: 0 })
  })

  it('validates stored challenge data', () => {
    const { data } = parseData({
      schemaVersion: 1,
      endless: { solved: 3, seed: 9, best: 1 },
      timed: { 5: { attempts: 2, successes: 1 }, 10: { attempts: 1, successes: 2 } },
    })
    expect(data.endless).toEqual({ solved: 3, seed: 9, best: 3 })
    expect(Object.keys(data.timed)).toEqual(['5'])
    expect(parseData({ schemaVersion: 1, endless: { solved: 4 } }).data.endless).toEqual({
      solved: 0,
      seed: null,
      best: 0,
    })
  })
})

describe('challenge pages', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows both modes on the challenge page', async () => {
    const w = await mountAt(ChallengeView, '/challenge')
    expect(w.text()).toContain('無盡模式')
    expect(w.text()).toContain('限時模式')
    expect(w.findAll('.size-card')).toHaveLength(3)
  })

  it('plays an endless puzzle and offers the next one', async () => {
    const w = await mountAt(EndlessView, '/endless')
    expect(w.get('h1').text()).toBe('無盡模式 第 1 題')
    const { seed } = useChallenges().currentRun()
    await solve(w, endlessPuzzle(seed, 0).solution)
    expect(w.text()).toContain('這一輪已連續解 1 題，新紀錄！')
    expect(w.text()).toContain('下一題')
    const again = await mountAt(EndlessView, '/endless?n=1')
    expect(again.get('h1').text()).toBe('無盡模式 第 2 題')
  })

  it('counts down, hides hints, and fails when time runs out', async () => {
    const w = await mountAt(TimedView, '/timed/5/7', { size: '5', seed: '7' })
    expect(w.get('.countdown').text()).toContain('02:00')
    expect(w.text()).toContain('離開頁面不會保存進度')
    // The countdown runs from the start, not from the first move.
    vi.advanceTimersByTime(3000)
    await flushPromises()
    expect(w.get('.countdown').text()).toContain('01:57')
    expect(w.text()).not.toContain('提示（')
    expect(w.findAll('button').some((b) => b.text().includes('💡'))).toBe(false)
    expect(useChallenges().stats(5).attempts).toBe(1)

    await w.get('[data-row="0"][data-col="0"]').trigger('pointerdown', { button: 0 })
    window.dispatchEvent(new MouseEvent('pointerup'))
    vi.advanceTimersByTime((TIME_LIMITS[5]! + 1) * 1000)
    await flushPromises()
    expect(w.text()).toContain('時間到')
    expect(w.find('[role="grid"]').attributes('aria-disabled')).toBe('true')
    expect(useChallenges().stats(5).successes).toBe(0)
  })

  it('records a timed success', async () => {
    const w = await mountAt(TimedView, '/timed/5/7', { size: '5', seed: '7' })
    await solve(w, generateRandomPuzzle({ size: 5, seed: 7 }).solution)
    expect(w.text()).toContain('挑戰成功')
    expect(useChallenges().stats(5).successes).toBe(1)
  })

  it('does not save timed games', async () => {
    const w = await mountAt(TimedView, '/timed/5/8', { size: '5', seed: '8' })
    await w.get('[data-row="0"][data-col="0"]').trigger('pointerdown', { button: 0 })
    window.dispatchEvent(new MouseEvent('pointerup'))
    w.unmount()
    const { readStorage } = await import('@/composables/useGameStorage')
    expect(readStorage(localStorage).data.progress).toEqual({})
  })
})
