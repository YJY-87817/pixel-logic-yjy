import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { Component } from 'vue'
import { readStorage } from '@/composables/useGameStorage'
import { useProgress } from '@/composables/useProgress'
import { useSettings } from '@/composables/useSettings'
import { puzzles } from '@/data/puzzles'
import { routes } from '@/router'
import HomeView from '@/views/HomeView.vue'
import LevelSelectView from '@/views/LevelSelectView.vue'
import SettingsView from '@/views/SettingsView.vue'

async function mountPage(component: Component, path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const w = mount(component, { global: { plugins: [router] } })
  await flushPromises()
  return w
}
const somethingFilled = Array.from({ length: 5 }, (_, r) =>
  Array.from({ length: 5 }, (_, c) => (r + c === 0 ? ('filled' as const) : ('unknown' as const))),
)

describe('HomeView', () => {
  it('offers start, level select and settings, without continue on a fresh start', async () => {
    const w = await mountPage(HomeView, '/')
    const links = w.findAll('nav a').map((a) => a.text().replace(/（.*）/, ''))
    expect(links).toEqual(['開始遊戲', '關卡選擇', '關卡編輯器', '成就', '設定'])
    expect(w.get('nav a').attributes('href')).toBe('/play/p01')
  })

  it('offers to continue the last unfinished game', async () => {
    useProgress().saveProgress('p02', somethingFilled, 4)
    const w = await mountPage(HomeView, '/')
    const first = w.get('nav a')
    expect(first.text()).toContain('繼續遊戲（關卡 2）')
    expect(first.attributes('href')).toBe('/play/p02')
  })

  it('starts from the first unfinished puzzle', async () => {
    useProgress().recordCompletion('p01', 10)
    const w = await mountPage(HomeView, '/')
    expect(w.get('nav a').attributes('href')).toBe('/play/p02')
    expect(w.text()).toContain(`已完成 1 / ${puzzles.length}`)
  })

  it('reports progress through an accessible progress bar', async () => {
    useProgress().recordCompletion('p01', 10)
    const w = await mountPage(HomeView, '/')
    const bar = w.get('[role="progressbar"]')
    expect(bar.attributes('aria-valuenow')).toBe('1')
    expect(bar.attributes('aria-valuemin')).toBe('0')
    expect(bar.attributes('aria-valuemax')).toBe('180')
  })

  it('describes the level list with the real number of puzzles', async () => {
    const w = await mountPage(HomeView, '/')
    const copy = w.get('a[href="/levels"] .menu-copy')
    expect(copy.attributes('data-description')).toBe('依棋盤尺寸探索 180 道題目')
  })

  it('names the brand lockup for assistive technology', async () => {
    const w = await mountPage(HomeView, '/')
    const brand = w.get('.brand-lockup')
    expect(brand.attributes('role')).toBe('img')
    expect(brand.attributes('aria-label')).toContain('Pixel Logic')
  })
})

describe('LevelSelectView progress', () => {
  it('shows overall progress and per-size completion counts', async () => {
    useProgress().recordCompletion('p01', 10)
    const w = await mountPage(LevelSelectView, '/levels')
    expect(w.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('1')
    expect(w.get('[role="progressbar"]').attributes('aria-valuemax')).toBe('180')
    expect(w.text()).toContain('已完成 1 / 180 關')
    const size5 = puzzles.filter((p) => p.width === 5 && p.height === 5).length
    expect(w.text()).toContain(`1 / ${size5} 完成`)
  })
})

describe('LevelSelectView', () => {
  it('groups levels by board size and keeps every level available', async () => {
    const count = (n: number) => puzzles.filter((p) => p.width === n && p.height === n).length
    const w = await mountPage(LevelSelectView, '/levels')
    expect(w.findAll('.size-option').map((button) => button.attributes('data-size'))).toEqual([
      '5x5',
      '7x5',
      '7x6',
      '7x7',
      '10x5',
      '11x6',
      '10x7',
      '7x10',
      '10x8',
      '8x10',
      '9x9',
      '12x7',
      '11x8',
      '10x9',
      '9x10',
      '12x8',
      '10x10',
      '11x10',
      '12x10',
      '11x11',
      '14x9',
      '12x12',
      '10x20',
      '15x15',
      '20x15',
      '18x20',
      '22x18',
      '20x20',
      '24x20',
      '25x25',
    ])
    expect(w.get('h2').text()).toBe('5×5')
    expect(w.findAll('a.level-card')).toHaveLength(count(5))
    expect(w.findAll('.level-card.locked')).toHaveLength(0)
    await w.get('[data-size="10x10"]').trigger('click')
    expect(w.get('h2').text()).toBe('10×10')
    expect(w.findAll('a.level-card')).toHaveLength(count(10))
  })

  it('reveals title, thumbnail and best time only for completed puzzles', async () => {
    const { recordCompletion, saveProgress } = useProgress()
    recordCompletion('p01', 65)
    saveProgress('p02', somethingFilled, 4)
    const w = await mountPage(LevelSelectView, '/levels')
    const cards = w.findAll('.level-card')
    expect(cards[0]!.text()).toContain('愛心')
    expect(cards[0]!.text()).toContain('最佳 01:05')
    expect(cards[0]!.find('svg[role="img"]').exists()).toBe(true)
    expect(cards[1]!.text()).toContain('進行中')
    expect(cards[1]!.text()).not.toContain('菱形')
    expect(w.findAll('.level-card.locked')).toHaveLength(0)
  })
})

describe('SettingsView', () => {
  it('changes settings', async () => {
    const w = await mountPage(SettingsView, '/settings')
    const [timer, sound] = w.findAll('input[type="checkbox"]')
    await timer!.setValue(false)
    await sound!.setValue(true)
    await w.get('input[value="contrast"]').setValue(true)
    expect(useSettings().settings.value).toEqual({
      theme: 'contrast',
      showTimer: false,
      soundEnabled: true,
    })
  })

  it('clears progress only after confirmation and keeps settings', async () => {
    useSettings().updateSettings({ showTimer: false })
    useProgress().recordCompletion('p01', 10)
    const w = await mountPage(SettingsView, '/settings')
    await w.get('button.danger').trigger('click')
    await w
      .findAll('button')
      .find((b) => b.text() === '取消')!
      .trigger('click')
    expect(useProgress().records.value.p01).toBeDefined()

    await w.get('button.danger').trigger('click')
    await w
      .findAll('button')
      .find((b) => b.text() === '確定清除')!
      .trigger('click')
    expect(useProgress().records.value).toEqual({})
    expect(w.text()).toContain('已清除所有進度')
    expect(readStorage(localStorage).data.settings.showTimer).toBe(false)
  })
})
