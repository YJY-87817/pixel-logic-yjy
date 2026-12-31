import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { evaluateAchievements } from '@/algorithms/achievements'
import AchievementToasts from '@/components/AchievementToasts.vue'
import { useAchievements } from '@/composables/useAchievements'
import { emptyData, readStorage, useGameStorage } from '@/composables/useGameStorage'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'
import { routes } from '@/router'
import AchievementsView from '@/views/AchievementsView.vue'

const byId = (data = emptyData()) =>
  Object.fromEntries(evaluateAchievements(data, puzzles).map((a) => [a.id, a]))

describe('evaluateAchievements', () => {
  it('starts with everything locked', () => {
    expect(Object.values(byId()).every((a) => !a.unlocked)).toBe(true)
    expect(byId()['clear-500']!.target).toBe(puzzles.length)
  })

  it('derives progress from saved data', () => {
    const data = emptyData()
    for (const p of puzzles.filter((x) => x.width === 5 && x.height === 5)) {
      data.records[p.id] = { bestSeconds: 25, completedAt: 'x' }
    }
    data.records.p18 = { completedAt: 'x' } // 25x25 with hints
    data.custom = { c1: { title: 'a', rows: ['#.'], createdAt: 'x', updatedAt: 'x' } }
    const a = byId(data)
    expect(a['first-clear']!.unlocked).toBe(true)
    expect(a['size-5-collector']!.unlocked).toBe(true)
    expect(a['speed-5']!.unlocked).toBe(true)
    expect(a['big-board']!.unlocked).toBe(true)
    // The hard puzzle was finished with hints only.
    expect(a['size-25-no-hint']!.unlocked).toBe(false)
    expect(a.creator!.unlocked).toBe(true)
  })
})

describe('useAchievements', () => {
  it('records unlock times once and announces them', () => {
    const { sync, toasts, unlockedCount } = useAchievements()
    expect(sync()).toEqual([])
    useProgress().recordCompletion('p01', 20)
    const fresh = sync()
    expect(fresh.map((a) => a.id)).toEqual(['first-clear', 'speed-5'])
    expect(toasts.value.map((t) => t.id)).toEqual(['first-clear', 'speed-5'])
    expect(sync()).toEqual([])
    expect(unlockedCount.value).toBe(2)
    expect(Object.keys(readStorage(localStorage).data.achievements)).toEqual([
      'first-clear',
      'speed-5',
    ])
  })

  it('keeps an unlocked achievement when its goal is no longer met', () => {
    // p103 was 25x25 when it was solved and has since been cropped.
    useProgress().recordCompletion('p103', 900)
    const { state } = useGameStorage()
    state.achievements['size-25-no-hint'] = '2026-12-01T00:00:00Z'
    const { achievements, sync } = useAchievements()
    const find = (id: string) => achievements.value.find((a) => a.id === id)!
    expect(byId(state)['size-25-no-hint']!.unlocked).toBe(false)
    expect(find('size-25-no-hint')).toMatchObject({
      unlocked: true,
      unlockedAt: '2026-12-01T00:00:00Z',
    })
    expect(find('big-board').unlocked).toBe(false)
    expect(sync().map((a) => a.id)).toEqual(['first-clear'])
  })

  it('is reset with all progress', () => {
    useProgress().recordCompletion('p01', 20)
    useAchievements().sync(false)
    useProgress().clearAllProgress()
    expect(useAchievements().unlockedCount.value).toBe(0)
    expect(readStorage(localStorage).data.achievements).toEqual({})
  })
})

describe('achievement UI', () => {
  it('shows a toast when an achievement unlocks, but not for old ones', async () => {
    const w = mount(AchievementToasts)
    await flushPromises()
    expect(w.findAll('.toast')).toHaveLength(0)
    useProgress().recordCompletion('p02', 99)
    await flushPromises()
    expect(w.text()).toContain('解鎖成就：初次完成')
    await w.get('.close').trigger('click')
    expect(w.findAll('.toast')).toHaveLength(0)
    w.unmount()
  })

  it('lists achievements with progress', async () => {
    useProgress().recordCompletion('p01', 99)
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/achievements')
    const w = mount(AchievementsView, { global: { plugins: [router] } })
    await flushPromises()
    expect(w.text()).toContain('已解鎖 1 / 8')
    expect(w.findAll('.card.unlocked')).toHaveLength(1)
    expect(w.findAll('progress').length).toBeGreaterThan(0)
  })
})
