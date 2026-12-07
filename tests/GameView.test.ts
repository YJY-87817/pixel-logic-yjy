import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import GameView from '@/views/GameView.vue'
import HomeView from '@/views/HomeView.vue'
import { getPuzzleById } from '@/data/puzzles'

async function mountGame(id: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: HomeView },
      { path: '/play/:id', name: 'game', component: GameView, props: true },
    ],
  })
  await router.push(`/play/${id}`)
  const w = mount(GameView, { props: { id }, global: { plugins: [router] } })
  await flushPromises()
  return w
}

describe('GameView', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows a not-found message for an unknown puzzle', async () => {
    const w = await mountGame('missing')
    expect(w.text()).toContain('找不到')
  })

  it('switches touch mode via the toolbar and applies it', async () => {
    const w = await mountGame('heart-5')
    await w.get('button[aria-pressed="false"]').trigger('click') // 標記
    await w.get('[data-row="0"][data-col="0"]').trigger('click')
    expect(w.get('[data-row="0"][data-col="0"]').classes()).toContain('marked')
  })

  it('shows the result exactly once when solved and locks the board', async () => {
    const w = await mountGame('heart-5')
    const solution = getPuzzleById('heart-5')!.solution
    for (const [r, row] of solution.entries()) {
      for (const [c, filled] of row.entries()) {
        if (filled) await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('click')
      }
    }
    expect(w.findAll('#result-title')).toHaveLength(1)
    expect(w.text()).toContain('完成')
    expect(w.text()).toContain('下一關')

    await w.get('[data-row="0"][data-col="1"]').trigger('click')
    expect(w.get('[data-row="0"][data-col="1"]').classes()).toContain('filled')
    expect(w.findAll('#result-title')).toHaveLength(1)

    await w
      .findAll('button')
      .find((b) => b.text() === '再玩一次')!
      .trigger('click')
    expect(w.find('#result-title').exists()).toBe(false)
    expect(w.findAll('.cell.filled')).toHaveLength(0)
  })

  it('reset clears the board', async () => {
    const w = await mountGame('heart-5')
    await w.get('[data-row="2"][data-col="2"]').trigger('click')
    expect(w.findAll('.cell.filled')).toHaveLength(1)
    await w
      .findAll('button')
      .find((b) => b.text() === '重置')!
      .trigger('click')
    expect(w.findAll('.cell.filled')).toHaveLength(0)
  })
})
