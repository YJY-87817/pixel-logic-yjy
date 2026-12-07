import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import GameBoard from '@/components/GameBoard.vue'
import type { CellState } from '@/types/game'

const board: CellState[][] = [
  ['unknown', 'filled'],
  ['marked', 'unknown'],
]
const clues = { rows: [[1], [0]], columns: [[2], [1, 1]] }

function mountBoard(props: Partial<InstanceType<typeof GameBoard>['$props']> = {}) {
  return mount(GameBoard, {
    props: { board, clues, cursor: { row: 0, col: 0 }, mode: 'fill', disabled: false, ...props },
    attachTo: document.body,
  })
}
const cell = (w: ReturnType<typeof mountBoard>, r: number, c: number) =>
  w.get(`[data-row="${r}"][data-col="${c}"]`)

describe('GameBoard', () => {
  it('renders row and column clues', () => {
    const w = mountBoard()
    expect(w.findAll('.row-clues .row').map((r) => r.text())).toEqual(['1', '0'])
    expect(w.findAll('.column-clues .column').map((c) => c.text())).toEqual(['2', '11'])
    expect(w.get('.column-clues .column:nth-child(2)').attributes('aria-label')).toContain('1 1')
  })

  it('renders cell states with text alternatives, not only color', () => {
    const w = mountBoard()
    expect(cell(w, 0, 1).classes()).toContain('filled')
    expect(cell(w, 0, 1).attributes('aria-label')).toContain('填滿')
    expect(cell(w, 1, 0).text()).toBe('×')
  })

  it('emits the current mode on click', async () => {
    const w = mountBoard({ mode: 'mark' })
    await cell(w, 1, 1).trigger('click')
    expect(w.emitted('action')).toEqual([[1, 1, 'mark']])
    expect(w.emitted('cursor')).toEqual([[1, 1]])
  })

  it('marks on right click and prevents the browser menu', async () => {
    const w = mountBoard({ mode: 'fill' })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    cell(w, 0, 0).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('action')).toEqual([[0, 0, 'mark']])
  })

  it('emits nothing when disabled', async () => {
    const w = mountBoard({ disabled: true })
    await cell(w, 0, 0).trigger('click')
    await cell(w, 0, 0).trigger('contextmenu')
    await cell(w, 0, 0).trigger('keydown', { key: 'Enter' })
    expect(w.emitted('action')).toBeUndefined()
  })

  it('supports keyboard moves, fill, mark and mode toggle', async () => {
    const w = mountBoard({ cursor: { row: 1, col: 1 } })
    const c = cell(w, 1, 1)
    await c.trigger('keydown', { key: 'ArrowUp' })
    await c.trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted('move')).toEqual([
      [-1, 0],
      [0, -1],
    ])
    await c.trigger('keydown', { key: ' ' })
    await c.trigger('keydown', { key: 'Enter' })
    await c.trigger('keydown', { key: 'X' })
    expect(w.emitted('action')).toEqual([
      [1, 1, 'fill'],
      [1, 1, 'fill'],
      [1, 1, 'mark'],
    ])
    await c.trigger('keydown', { key: 'm' })
    expect(w.emitted('toggleMode')).toHaveLength(1)
  })

  it('makes only the cursor cell tabbable', () => {
    const w = mountBoard({ cursor: { row: 1, col: 0 } })
    expect(w.findAll('[tabindex="0"]')).toHaveLength(1)
    expect(cell(w, 1, 0).attributes('tabindex')).toBe('0')
  })
})
