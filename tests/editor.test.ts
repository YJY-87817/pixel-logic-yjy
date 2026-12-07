import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { encodeShareCode } from '@/algorithms/shareCode'
import { checkUniqueness } from '@/algorithms/uniqueness'
import { readStorage, reloadGameStorage } from '@/composables/useGameStorage'
import { useCustomPuzzles } from '@/composables/useCustomPuzzles'
import { useEditor } from '@/composables/useEditor'
import { useProgress } from '@/composables/useProgress'
import { routes } from '@/router'
import EditorListView from '@/views/EditorListView.vue'
import EditorView from '@/views/EditorView.vue'
import SharedPlayView from '@/views/SharedPlayView.vue'

const grid = (...rows: string[]) => rows.map((r) => [...r].map((ch) => ch === '#'))

describe('checkUniqueness', () => {
  it('reports empty, unique and ambiguous drawings', () => {
    expect(checkUniqueness(grid('..', '..')).status).toBe('empty')
    expect(checkUniqueness(grid('#.#', '###', '.#.')).status).toBe('unique')
    const report = checkUniqueness(grid('#.', '.#'))
    expect(report.status).toBe('multiple')
    expect(report.ambiguous).toHaveLength(4)
  })
})

describe('useEditor', () => {
  it('draws, erases with a drag starting on a filled cell, and undoes', () => {
    const onChange = vi.fn()
    const editor = useEditor(['.....', '.....'], onChange)
    editor.startStroke(0, 0)
    editor.continueStroke(0, 3)
    editor.endStroke()
    expect(onChange).toHaveBeenLastCalledWith(['####.', '.....'])
    editor.startStroke(0, 1)
    editor.continueStroke(0, 2)
    editor.endStroke()
    expect(onChange).toHaveBeenLastCalledWith(['#..#.', '.....'])
    editor.undo()
    expect(onChange).toHaveBeenLastCalledWith(['####.', '.....'])
    editor.redo()
    editor.clear()
    expect(onChange).toHaveBeenLastCalledWith(['.....', '.....'])
    editor.undo()
    expect(editor.clues.value.rows).toEqual([[1, 1], [0]])
  })
})

describe('useCustomPuzzles', () => {
  it('creates, updates, plays and deletes puzzles in storage', () => {
    const custom = useCustomPuzzles()
    const id = custom.create(5)
    expect(custom.get(id)!.rows).toEqual(Array(5).fill('.....'))
    custom.update(id, { title: '我的貓', rows: ['#####', '.....', '.....', '.....', '.....'] })
    expect(custom.recordCompletion(id, 12, 0)).toEqual({ isNewBest: false, bestSeconds: 12 })
    expect(custom.recordCompletion(id, 9, 0).isNewBest).toBe(true)
    expect(custom.recordCompletion(id, 3, 2).bestSeconds).toBe(9)

    reloadGameStorage()
    expect(useCustomPuzzles().get(id)?.title).toBe('我的貓')
    // Changing the picture clears the best time.
    custom.update(id, { rows: ['#....', '.....', '.....', '.....', '.....'] })
    expect(custom.get(id)!.bestSeconds).toBeUndefined()

    custom.remove(id)
    expect(readStorage(localStorage).data.custom).toEqual({})
  })

  it('keeps own puzzles when all progress is cleared', () => {
    const custom = useCustomPuzzles()
    const id = custom.create(5)
    custom.update(id, { rows: ['#....', '.....', '.....', '.....', '.....'] })
    custom.recordCompletion(id, 5, 0)
    useProgress().clearAllProgress()
    expect(custom.get(id)).toBeDefined()
    expect(custom.get(id)!.bestSeconds).toBeUndefined()
  })
})

async function mountAt(component: Parameters<typeof mount>[0], path: string, props = {}) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const w = mount(component, { props, global: { plugins: [router] } })
  await flushPromises()
  return { w, router }
}

describe('editor pages', () => {
  it('creates a puzzle from the list and opens it', async () => {
    const { w, router } = await mountAt(EditorListView, '/editor')
    expect(w.text()).toContain('還沒有自己的關卡')
    await w
      .findAll('button')
      .find((b) => b.text() === '10 × 10')!
      .trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('editor')
    expect(useCustomPuzzles().list.value).toHaveLength(1)
  })

  it('blocks sharing until the drawing is uniquely solvable', async () => {
    const custom = useCustomPuzzles()
    const id = custom.create(5)
    const { w } = await mountAt(EditorView, `/editor/${id}`, { id })
    const shareButton = () => w.findAll('button').find((b) => b.text() === '分享連結')!
    expect(w.text()).toContain('畫出圖案')
    expect(shareButton().attributes('disabled')).toBeDefined()

    // Two diagonal cells: ambiguous.
    for (const [r, c] of [
      [0, 0],
      [1, 1],
    ]) {
      await w.get(`[data-row="${r}"][data-col="${c}"]`).trigger('pointerdown', { button: 0 })
      window.dispatchEvent(new MouseEvent('pointerup'))
    }
    await new Promise((resolve) => setTimeout(resolve, 350))
    await flushPromises()
    expect(w.text()).toContain('有多個解')
    expect(w.findAll('.hint-dot').length).toBeGreaterThan(0)
    expect(shareButton().attributes('disabled')).toBeDefined()

    // Fill a full row instead: unique.
    custom.update(id, { rows: ['#####', '.....', '.....', '.....', '.....'] })
    const again = await mountAt(EditorView, `/editor/${id}`, { id })
    expect(again.w.text()).toContain('唯一解')
    const share = again.w.findAll('button').find((b) => b.text() === '分享連結')!
    expect(share.attributes('disabled')).toBeUndefined()
    await share.trigger('click')
    await flushPromises()
    const url = (again.w.get('.share input').element as HTMLInputElement).value
    expect(url).toMatch(/\/shared\/[A-Za-z0-9_-]+$/)
  })

  it('plays a shared link and warns when it is not unique', async () => {
    const good = encodeShareCode({ title: '橫線', solution: grid('###', '...', '...') })
    const { w } = await mountAt(SharedPlayView, `/shared/${good}`, { code: good })
    expect(w.get('h1').text()).toBe('分享的題目')
    expect(w.text()).not.toContain('不是唯一解')

    const ambiguous = encodeShareCode({ title: 'x', solution: grid('#.', '.#') })
    const second = await mountAt(SharedPlayView, `/shared/${ambiguous}`, { code: ambiguous })
    expect(second.w.text()).toContain('不是唯一解')

    const broken = await mountAt(SharedPlayView, '/shared/zz', { code: 'zz' })
    expect(broken.w.text()).toContain('已損壞')
  })
})

describe('shared link uniqueness message', () => {
  it('says "cannot confirm" when the check gives up', async () => {
    vi.resetModules()
    vi.doMock('@/algorithms/uniqueness', () => ({
      EDITOR_MAX_NODES: 1,
      checkUniqueness: () => ({ status: 'aborted', ambiguous: [] }),
    }))
    const { default: View } = await import('@/views/SharedPlayView.vue')
    const { routes: r } = await import('@/router')
    const code = encodeShareCode({ title: 'x', solution: grid('##', '#.') })
    const router = createRouter({ history: createMemoryHistory(), routes: r })
    await router.push(`/shared/${code}`)
    const w = mount(View, { props: { code }, global: { plugins: [router] } })
    await flushPromises()
    expect(w.text()).toContain('無法確認是否唯一解')
    expect(w.text()).not.toContain('不是唯一解')
    vi.doUnmock('@/algorithms/uniqueness')
    vi.resetModules()
  })
})
