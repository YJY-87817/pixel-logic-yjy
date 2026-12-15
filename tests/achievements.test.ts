import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { evaluateAchievements } from '@/algorithms/achievements'
import AchievementToasts from '@/components/AchievementToasts.vue'
import { useAchievements } from '@/composables/useAchievements'
import { useChallenges } from '@/composables/useChallenges'
import { emptyData, readStorage } from '@/composables/useGameStorage'
import { useProgress } from '@/composables/useProgress'
import { puzzles } from '@/data/puzzles'
import { routes } from '@/router'
import AchievementsView from '@/views/AchievementsView.vue'

const byId = (data = emptyData()) =>
  Object.fromEntries(evaluateAchievements(data, puzzles).map((a) => [a.id, a]))

describe('evaluateAchievements', () => {
  it('starts with everything locked', () => {
    expect(Object.values(byId()).every((a) => !a.unlocked)).toBe(true)
    expect(byId()['all-clear']!.target).toBe(puzzles.length)
  })

  it('derives progress from saved data', () => {
    const data = emptyData()
    for (const p of puzzles.filter((x) => x.width === 5 && x.height === 5)) {
      data.records[p.id] = { bestSeconds: 25, completedAt: 'x' }
    }
    data.records.p18 = { completedAt: 'x' } // 25x25 with hints
    data.daily = Object.fromEntries(
      [
        '2026-12-01',
        '2026-12-02',
        '2026-12-03',
        '2026-12-04',
        '2026-12-05',
        '2026-12-06',
        '2026-12-07',
      ].map((d) => [d, { completedAt: 'x' }]),
    )
    data.randomStats = { 5: { completed: 6 }, 10: { completed: 4 } }
    data.endless = { solved: 0, seed: null, best: 9 }
    data.timed = { 15: { attempts: 3, successes: 1 } }
    data.custom = { c1: { title: 'a', rows: ['#.'], createdAt: 'x', updatedAt: 'x' } }
    const a = byId(data)
    expect(a['first-clear']!.unlocked).toBe(true)
    expect(a['size-5-all']!.unlocked).toBe(true)
    expect(a['speed-5']!.unlocked).toBe(true)
    expect(a['big-board']!.unlocked).toBe(true)
    // The hard puzzle was finished with hints only.
    expect(a['size-25-no-hint']!.unlocked).toBe(false)
    expect(a['daily-7']!.unlocked).toBe(true)
    expect(a['random-10']!.unlocked).toBe(true)
    expect(a['endless-10']).toMatchObject({ unlocked: false, current: 9 })
    expect(a['timed-15']!.unlocked).toBe(true)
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
    useChallenges().recordTimedSuccess(15, 100)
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
    expect(w.text()).toContain('已解鎖 1 / 12')
    expect(w.findAll('.card.unlocked')).toHaveLength(1)
    expect(w.findAll('progress').length).toBeGreaterThan(0)
  })
})
