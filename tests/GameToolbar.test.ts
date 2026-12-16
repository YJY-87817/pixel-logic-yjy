import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import GameToolbar from '@/components/GameToolbar.vue'

const base = { mode: 'fill' as const, canUndo: false, canRedo: false, hintsUsed: 0 }

describe('GameToolbar', () => {
  it('shows the move button only for large boards', async () => {
    expect(mount(GameToolbar, { props: base }).text()).not.toContain('移動')
    const w = mount(GameToolbar, { props: { ...base, canPan: true } })
    const move = w.findAll('button').find((b) => b.text().includes('移動'))!
    await move.trigger('click')
    expect(w.emitted('togglePan')).toHaveLength(1)
  })

  it('shows move mode as the active tool while panning', () => {
    const w = mount(GameToolbar, { props: { ...base, canPan: true, panning: true } })
    const pressed = w.findAll('button[aria-pressed="true"]').map((b) => b.text())
    expect(pressed).toEqual(['✥ 移動'])
  })

  it('disables undo and redo when unavailable and shows the hint count', () => {
    const w = mount(GameToolbar, { props: { ...base, canUndo: true, hintsUsed: 3 } })
    expect(w.get('button[aria-label="復原"]').attributes('disabled')).toBeUndefined()
    expect(w.get('button[aria-label="重做"]').attributes('disabled')).toBeDefined()
    expect(w.text()).toContain('已用 3')
  })

  it('collapses and expands, keeping the mode buttons', async () => {
    const w = mount(GameToolbar, { props: base })
    const toggle = w.get('.collapse-toggle')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(w.get('.toolbar').classes()).toContain('collapsed')
    expect(w.findAll('.mode')).toHaveLength(2)

    await toggle.trigger('click')
    expect(w.get('.toolbar').classes()).not.toContain('collapsed')
  })
})
