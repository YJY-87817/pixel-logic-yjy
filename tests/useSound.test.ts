import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSettings } from '@/composables/useSettings'
import { useSound } from '@/composables/useSound'

function fakeAudio() {
  const started: number[] = []
  class FakeContext {
    state = 'running'
    currentTime = 0
    destination = {}
    resume = vi.fn()
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: { value: 0 },
        connect: (node: unknown) => node,
        start: () => started.push(osc.frequency.value),
        stop: vi.fn(),
      }
      return osc
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: (node: unknown) => node,
      }
    }
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return started
}

describe('useSound', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is silent unless enabled in settings', () => {
    const started = fakeAudio()
    useSound().play('fill')
    expect(started).toEqual([])
    useSettings().updateSettings({ soundEnabled: true })
    useSound().play('complete')
    expect(started).toHaveLength(4)
  })

  it('does nothing without Web Audio', () => {
    vi.stubGlobal('AudioContext', undefined)
    useSettings().updateSettings({ soundEnabled: true })
    expect(() => useSound().play('fill')).not.toThrow()
  })
})
