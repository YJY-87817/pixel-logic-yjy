import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDuration, useGameTimer } from '@/composables/useGameTimer'

describe('formatDuration', () => {
  it('formats minutes and seconds', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(65)).toBe('01:05')
    expect(formatDuration(3725)).toBe('1:02:05')
  })

  it('clamps negative values', () => {
    expect(formatDuration(-3)).toBe('00:00')
  })
})

describe('useGameTimer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('counts elapsed seconds while running', () => {
    const timer = useGameTimer()
    timer.start()
    vi.advanceTimersByTime(3000)
    expect(timer.elapsedSeconds.value).toBe(3)
  })

  it('stops counting after stop and resumes from where it was', () => {
    const timer = useGameTimer()
    timer.start()
    vi.advanceTimersByTime(2000)
    timer.stop()
    vi.advanceTimersByTime(5000)
    expect(timer.elapsedSeconds.value).toBe(2)
    timer.start()
    vi.advanceTimersByTime(1000)
    expect(timer.elapsedSeconds.value).toBe(3)
  })

  it('ignores a second start', () => {
    const timer = useGameTimer()
    timer.start()
    vi.advanceTimersByTime(1000)
    timer.start()
    vi.advanceTimersByTime(1000)
    expect(timer.elapsedSeconds.value).toBe(2)
  })

  it('resets to zero and stops', () => {
    const timer = useGameTimer()
    timer.start()
    vi.advanceTimersByTime(4000)
    timer.reset()
    vi.advanceTimersByTime(4000)
    expect(timer.elapsedSeconds.value).toBe(0)
    expect(timer.running.value).toBe(false)
  })
})
