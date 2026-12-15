import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { generateClues } from '@/algorithms/clueGenerator'
import { describeStep, explainSolution, knowledgeAfter } from '@/algorithms/solutionSteps'
import { useProgress } from '@/composables/useProgress'
import { PUZZLE_SOURCES, puzzles } from '@/data/puzzles'
import { parsePuzzleSource } from '@/data/puzzleLoader'
import { routes } from '@/router'
import SolveView from '@/views/SolveView.vue'

const grid = (...rows: string[]) => rows.map((r) => [...r].map((ch) => ch === '#'))

describe('explainSolution', () => {
  it('reaches the full answer for every built-in puzzle without revealing', () => {
    for (const source of PUZZLE_SOURCES) {
      const p = parsePuzzleSource(source)
      const steps = explainSolution(generateClues(p.solution), p.solution)
      expect(knowledgeAfter(steps, steps.length, p.width, p.height), p.id).toEqual(p.solution)
      expect(
        steps.some((s) => s.kind === 'reveal'),
        p.id,
      ).toBe(false)
    }
  })

  it('records each line step with the cells it decided', () => {
    const solution = grid('###', '...', '#..')
    const steps = explainSolution(generateClues(solution), solution)
    expect(steps[0]).toEqual({
      kind: 'line',
      axis: 'row',
      index: 0,
      clue: [3],
      cells: [
        { row: 0, col: 0, filled: true },
        { row: 0, col: 1, filled: true },
        { row: 0, col: 2, filled: true },
      ],
    })
    // No step repeats a cell.
    const seen = new Set<string>()
    for (const step of steps) {
      for (const c of step.cells) {
        expect(seen.has(`${c.row},${c.col}`)).toBe(false)
        seen.add(`${c.row},${c.col}`)
      }
    }
  })

  it('uses a contradiction step when line solving stalls', () => {
    const p = puzzles.find((x) => x.id === 'p07')!
    const steps = explainSolution(generateClues(p.solution), p.solution)
    expect(steps.some((s) => s.kind === 'contradiction')).toBe(true)
  })

  it('reveals the rest when logic is not enough', () => {
    // Two solutions: logic cannot decide, so the given answer is revealed.
    const solution = grid('#.', '.#')
    const steps = explainSolution(generateClues(solution), solution)
    expect(steps.at(-1)?.kind).toBe('reveal')
    expect(knowledgeAfter(steps, steps.length, 2, 2)).toEqual(solution)
  })

  it('describes steps in words', () => {
    expect(
      describeStep({
        kind: 'line',
        axis: 'col',
        index: 2,
        clue: [1, 2],
        cells: [{ row: 0, col: 2, filled: true }],
      }),
    ).toBe('第 3 欄（提示 1 2）：依提示與已知格子，可確定 1 格填滿。')
    expect(
      describeStep({ kind: 'contradiction', cells: [{ row: 1, col: 0, filled: false }] }),
    ).toContain('所以它是空白')
  })
})

async function mountSolve(source: string, id: string, query = '') {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(`/solve/${source}/${id}${query}`)
  const w = mount(SolveView, { props: { source, id }, global: { plugins: [router] } })
  await flushPromises()
  return w
}

describe('SolveView', () => {
  it('asks before showing the answer of an unfinished puzzle', async () => {
    const w = await mountSolve('builtin', 'p01')
    expect(w.text()).toContain('看解法？')
    expect(w.find('[role="grid"]').exists()).toBe(false)
    await w
      .findAll('button')
      .find((b) => b.text() === '我要看解法')!
      .trigger('click')
    expect(w.find('[role="grid"]').exists()).toBe(true)
  })

  it('opens directly for completed puzzles and from a result screen', async () => {
    useProgress().recordCompletion('p01', 10)
    expect((await mountSolve('builtin', 'p01')).find('[role="grid"]').exists()).toBe(true)
    expect((await mountSolve('random', '5-42', '?done=1')).find('[role="grid"]').exists()).toBe(
      true,
    )
  })

  it('steps forward and back, highlighting the changed cells', async () => {
    const w = await mountSolve('builtin', 'p01', '?done=1')
    expect(w.text()).toContain('步驟 0 / 11')
    const next = () => w.findAll('button').find((b) => b.text().startsWith('下一步'))!
    await next().trigger('click')
    expect(w.text()).toContain('步驟 1 / 11')
    expect(w.findAll('.hint-dot').length).toBeGreaterThan(0)
    expect(w.text()).toMatch(/第 \d+ (列|欄)（提示/)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }))
    await w.vm.$nextTick()
    expect(w.text()).toContain('步驟 11 / 11')
    expect(w.findAll('.cell.filled')).toHaveLength(
      puzzles[0]!.solution.flat().filter(Boolean).length,
    )
    expect(w.findAll('.cell.known-empty').length).toBeGreaterThan(0)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    await w.vm.$nextTick()
    expect(w.text()).toContain('步驟 10 / 11')
    w.unmount()
  })

  it('rejects unknown sources and ids', async () => {
    expect((await mountSolve('builtin', 'nope')).text()).toContain('找不到題目')
    expect((await mountSolve('random', '7-1')).text()).toContain('找不到題目')
    expect((await mountSolve('elsewhere', 'x')).text()).toContain('找不到題目')
  })
})
