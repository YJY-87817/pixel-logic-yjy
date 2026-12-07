import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import GameBoard from '@/components/GameBoard.vue'
import type { CellState } from '@/types/game'

const board: CellState[][] = [
  ['unknown', 'filled'],
  ['unknown', 'unknown'],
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
    expect(cell(w, 1, 0).attributes('aria-label')).toContain('空白')
  })

  it('starts a stroke with the current mode on primary press', async () => {
    const w = mountBoard({ mode: 'clear' })
    await cell(w, 1, 1).trigger('pointerdown', { button: 0 })
    expect(w.emitted('strokeStart')).toEqual([[1, 1, 'clear']])
  })

  it('clears on right press and prevents the browser menu', async () => {
    const w = mountBoard({ mode: 'fill' })
    await cell(w, 0, 0).trigger('pointerdown', { button: 2 })
    expect(w.emitted('strokeStart')).toEqual([[0, 0, 'clear']])
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    cell(w, 0, 0).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('follows the pointer across cells and ends on release', async () => {
    const w = mountBoard()
    const target = cell(w, 0, 1).element
    document.elementFromPoint = vi.fn(() => target)
    await cell(w, 0, 0).trigger('pointerdown', { button: 0 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 5, clientY: 5 }))
    window.dispatchEvent(new MouseEvent('pointerup'))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 5, clientY: 5 }))
    expect(w.emitted('strokeMove')).toEqual([[0, 1]])
    expect(w.emitted('strokeEnd')).toHaveLength(1)
  })

  it('does not paint in move mode', async () => {
    const w = mountBoard({ panning: true })
    await cell(w, 0, 0).trigger('pointerdown', { button: 0 })
    expect(w.emitted('strokeStart')).toBeUndefined()
    expect(w.get('.cells').classes()).toContain('panning')
  })

  it('reports whether the board is larger than the screen', () => {
    const w = mountBoard()
    expect(w.emitted('oversized')).toEqual([[false]])
  })

  it('ignores other mouse buttons', async () => {
    const w = mountBoard()
    await cell(w, 0, 0).trigger('pointerdown', { button: 1 })
    expect(w.emitted('strokeStart')).toBeUndefined()
  })

  it('emits nothing when disabled', async () => {
    const w = mountBoard({ disabled: true })
    await cell(w, 0, 0).trigger('pointerdown', { button: 0 })
    await cell(w, 0, 0).trigger('keydown', { key: 'Enter' })
    expect(w.emitted('strokeStart')).toBeUndefined()
    expect(w.emitted('action')).toBeUndefined()
  })

  it('supports keyboard moves, fill, clear and tool toggle', async () => {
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
    await c.trigger('keydown', { key: 'Delete' })
    expect(w.emitted('action')).toEqual([
      [1, 1, 'fill'],
      [1, 1, 'fill'],
      [1, 1, 'clear'],
      [1, 1, 'clear'],
    ])
    await c.trigger('keydown', { key: 'm' })
    expect(w.emitted('toggleMode')).toHaveLength(1)
  })

  it('dims clues of lines that match, and shows hint markers', () => {
    const w = mountBoard({
      board: [
        ['filled', 'unknown'],
        ['filled', 'unknown'],
      ],
      clues: { rows: [[1], [2]], columns: [[2], [0]] },
      hinted: [
        [true, false],
        [false, false],
      ],
    })
    expect(w.findAll('.row-clues .row').map((r) => r.classes('done'))).toEqual([true, false])
    expect(w.findAll('.column-clues .column').map((c) => c.classes('done'))).toEqual([true, true])
    expect(w.get('.row-clues .row').attributes('aria-label')).toContain('已符合')
    expect(cell(w, 0, 0).find('.hint-dot').exists()).toBe(true)
    expect(cell(w, 0, 0).attributes('aria-label')).toContain('提示')
    expect(cell(w, 1, 0).find('.hint-dot').exists()).toBe(false)
  })

  it('moves the cursor to a cell that receives focus', async () => {
    const w = mountBoard({ cursor: { row: 0, col: 0 } })
    await cell(w, 1, 1).trigger('focusin')
    await cell(w, 0, 0).trigger('focusin')
    expect(w.emitted('focusCell')).toEqual([[1, 1]])
  })

  it('makes only the cursor cell tabbable', () => {
    const w = mountBoard({ cursor: { row: 1, col: 0 } })
    expect(w.findAll('[tabindex="0"]')).toHaveLength(1)
    expect(cell(w, 1, 0).attributes('tabindex')).toBe('0')
  })
})
