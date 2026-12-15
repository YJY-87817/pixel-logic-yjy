import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { getPuzzleById } from '@/data/puzzles'
import { routes } from '@/router'
import GameView from '@/views/GameView.vue'
import RandomPlayView from '@/views/RandomPlayView.vue'
import DailyView from '@/views/DailyView.vue'

async function mountGame(id: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(`/play/${id}`)
  const w = mount(GameView, { props: { id }, global: { plugins: [router] } })
  await flushPromises()
  return w
}
type Wrapper = Awaited<ReturnType<typeof mountGame>>

/** Press and release on a cell, as a click or tap does. */
async function tap(w: Wrapper, r: number, c: number) {
  await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
  window.dispatchEvent(new MouseEvent('pointerup'))
  await w.vm.$nextTick()
}

async function solve(w: Wrapper, id: string) {
  for (const [r, row] of getPuzzleById(id)!.solution.entries()) {
    for (const [c, filled] of row.entries()) {
      const cell = w.get(`[data-row="${r}"][data-col="${c}"]`)
      if (filled && !cell.classes('filled')) await tap(w, r, c)
    }
  }
}

const button = (w: Wrapper, text: string) => w.findAll('button').find((b) => b.text() === text)!

describe('GameView', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows a not-found message for an unknown puzzle', async () => {
    const w = await mountGame('missing')
    expect(w.text()).toContain('找不到')
  })

  it('switches touch mode via the toolbar and applies it', async () => {
    const w = await mountGame('p01')
    await w.get('button[aria-pressed="false"]').trigger('click') // 標記
    await tap(w, 0, 0)
    expect(w.get('[data-row="0"][data-col="0"]').classes()).toContain('marked')
  })

  it('hides the puzzle title until it is solved', async () => {
    const w = await mountGame('p01')
    expect(w.get('h1').text()).toBe('關卡 1')
    expect(w.text()).not.toContain(getPuzzleById('p01')!.title)
  })

  it('shows the result exactly once when solved, records it and locks the board', async () => {
    const w = await mountGame('p01')
    await solve(w, 'p01')
    expect(w.findAll('#result-title')).toHaveLength(1)
    expect(w.get('h1').text()).toBe(getPuzzleById('p01')!.title)
    expect(w.get('.cells').classes()).toContain('celebrate')
    expect(useProgress().records.value.p01).toBeDefined()
    expect(useProgress().progress.value.p01).toBeUndefined()
    // The next puzzle in board-size order is offered.
    expect(w.get('a.btn-primary').attributes('href')).toContain('/play/p02')

    await tap(w, 0, 1)
    expect(w.get('[data-row="0"][data-col="1"]').classes()).toContain('filled')
    expect(w.findAll('#result-title')).toHaveLength(1)

    await button(w, '再玩一次').trigger('click')
    expect(w.find('#result-title').exists()).toBe(false)
    expect(w.findAll('.cell.filled')).toHaveLength(0)
  })

  it('announces a new best time', async () => {
    useProgress().recordCompletion('p01', 999)
    const w = await mountGame('p01')
    await solve(w, 'p01')
    expect(w.text()).toContain('新紀錄')
  })

  it('reset clears the board and its save', async () => {
    const w = await mountGame('p01')
    await tap(w, 2, 2)
    expect(useProgress().progress.value.p01).toBeDefined()
    await button(w, '重置').trigger('click')
    expect(w.findAll('.cell.filled')).toHaveLength(0)
    expect(useProgress().progress.value.p01).toBeUndefined()
  })

  it('saves after each action and restores the board and time', async () => {
    const w = await mountGame('p01')
    await tap(w, 2, 2)
    vi.advanceTimersByTime(5000)
    await tap(w, 0, 0)
    w.unmount()

    const saved = useProgress().progress.value.p01!
    expect(saved.cells[2]).toBe('..#..')
    expect(saved.elapsedSeconds).toBe(5)
    expect(useProgress().continuePuzzleId.value).toBe('p01')

    const again = await mountGame('p01')
    expect(again.findAll('.cell.filled')).toHaveLength(2)
    expect(again.get('.timer').text()).toBe('00:05')
  })

  it('saves the time when the tab is hidden', async () => {
    const w = await mountGame('p01')
    await tap(w, 2, 2)
    vi.advanceTimersByTime(7000)
    window.dispatchEvent(new Event('pagehide'))
    expect(useProgress().progress.value.p01!.elapsedSeconds).toBe(7)
    w.unmount()
  })

  it('allows puzzles of every board size without unlocking earlier levels', async () => {
    const w = await mountGame('p03')
    expect(w.get('h1').text()).toBe('關卡 2009')
    expect(w.find('[role="grid"]').exists()).toBe(true)
    expect(w.text()).not.toContain('尚未解鎖')
  })

  it('hides the timer when the setting is off', async () => {
    useSettings().updateSettings({ showTimer: false })
    const w = await mountGame('p01')
    expect(w.find('.timer').exists()).toBe(false)
  })

  it('uses the mark-all rule when it is on', async () => {
    useSettings().updateSettings({ requireMarkingEmptyCells: true })
    const w = await mountGame('p01')
    await solve(w, 'p01')
    expect(w.find('#result-title').exists()).toBe(false)
    expect(w.text()).toContain('需標記空白格')
  })

  it('undoes and redoes with the toolbar and keyboard shortcuts', async () => {
    const w = await mountGame('p01')
    const undoBtn = () => w.get('button[aria-label="復原"]')
    expect(undoBtn().attributes('disabled')).toBeDefined()
    await tap(w, 2, 2)
    expect(undoBtn().attributes('disabled')).toBeUndefined()

    await undoBtn().trigger('click')
    expect(w.findAll('.cell.filled')).toHaveLength(0)
    await w.get('button[aria-label="重做"]').trigger('click')
    expect(w.findAll('.cell.filled')).toHaveLength(1)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))
    await w.vm.$nextTick()
    expect(w.findAll('.cell.filled')).toHaveLength(0)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Z', metaKey: true, shiftKey: true }))
    await w.vm.$nextTick()
    expect(w.findAll('.cell.filled')).toHaveLength(1)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', ctrlKey: true }))
    await w.vm.$nextTick()
    expect(w.findAll('.cell.filled')).toHaveLength(1)
    w.unmount()
  })

  it('reveals a cell with a hint, saves the count and skips the best time', async () => {
    const w = await mountGame('p01')
    await button(w, '💡 提示').trigger('click')
    expect(w.findAll('.hint-dot')).toHaveLength(1)
    expect(w.text()).toContain('已用 1')
    expect(useProgress().progress.value.p01!.hintsUsed).toBe(1)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h' }))
    await w.vm.$nextTick()
    expect(w.findAll('.hint-dot')).toHaveLength(2)

    await solve(w, 'p01')
    expect(w.text()).toContain('使用提示 2 次，不計入最佳時間')
    expect(useProgress().records.value.p01).toEqual({ completedAt: expect.any(String) })
    w.unmount()
  })
})

describe('RandomPlayView', () => {
  async function mountRandom(size: string, seed: string) {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push(`/random/${size}/${seed}`)
    const w = mount(RandomPlayView, { props: { size, seed }, global: { plugins: [router] } })
    await flushPromises()
    return w
  }

  it('plays the puzzle of the seed and records the size stats', async () => {
    const w = await mountRandom('5', '42')
    expect(w.get('h1').text()).toBe('隨機 5 × 5')
    expect(w.text()).toContain('題號 42')
    const { generateRandomPuzzle } = await import('@/algorithms/puzzleGenerator')
    const { solution } = generateRandomPuzzle({ size: 5, seed: 42 })
    for (const [r, row] of solution.entries()) {
      for (const [c, filled] of row.entries()) {
        if (filled) {
          await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
          window.dispatchEvent(new MouseEvent('pointerup'))
        }
      }
    }
    await w.vm.$nextTick()
    expect(w.text()).toContain('完成')
    expect(w.get('h1').text()).toBe('隨機 5 × 5')
    expect(w.text()).toContain('再來一題')
    expect(useProgress().randomStats.value[5]?.completed).toBe(1)
  })

  it('rejects unsupported sizes and bad seeds', async () => {
    expect((await mountRandom('7', '1')).text()).toContain('網址不正確')
    expect((await mountRandom('5', 'abc')).text()).toContain('網址不正確')
  })
})

describe('DailyView', () => {
  it("plays today's puzzle and records the streak", async () => {
    const { dailyPuzzle, dateKey } = await import('@/algorithms/daily')
    const today = dateKey()
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/daily')
    const w = mount(DailyView, { global: { plugins: [router] } })
    await flushPromises()
    expect(w.get('h1').text()).toMatch(/^每日挑戰 \d+\/\d+$/)
    expect(w.text()).toContain('連續 0 天')
    for (const [r, row] of dailyPuzzle(today).solution.entries()) {
      for (const [c, filled] of row.entries()) {
        if (filled) {
          await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
          window.dispatchEvent(new MouseEvent('pointerup'))
        }
      }
    }
    await w.vm.$nextTick()
    expect(w.text()).toContain('連續完成 1 天')
    expect(useProgress().daily.value[today]).toBeDefined()
    w.unmount()
  })
})
