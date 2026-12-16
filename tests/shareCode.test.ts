import { describe, expect, it } from 'vitest'
import { decodeShareCode, encodeShareCode } from '@/algorithms/shareCode'
import { puzzles } from '@/data/puzzles'

describe('share codes', () => {
  it('round-trips every built-in puzzle with its title', () => {
    for (const p of puzzles) {
      const code = encodeShareCode({ title: p.title, solution: p.solution as boolean[][] })
      expect(code).toMatch(/^[A-Za-z0-9_-]+$/)
      expect(decodeShareCode(code)).toEqual({ title: p.title, solution: p.solution })
    }
  })

  it('keeps non-square sizes and multi-byte titles', () => {
    const solution = [
      [true, false, true],
      [false, true, false],
    ]
    expect(decodeShareCode(encodeShareCode({ title: '貓 🐱', solution }))).toEqual({
      title: '貓 🐱',
      solution,
    })
  })

  it('stays short: a 25x25 puzzle fits in a URL', () => {
    const p = puzzles.find((x) => x.width === 25)!
    expect(
      encodeShareCode({ title: p.title, solution: p.solution as boolean[][] }).length,
    ).toBeLessThan(120)
  })

  it('rejects damaged or unsupported codes', () => {
    const good = encodeShareCode({ title: 'x', solution: [[true]] })
    expect(decodeShareCode('')).toBeNull()
    expect(decodeShareCode('not valid!')).toBeNull()
    expect(decodeShareCode(good.slice(0, 3))).toBeNull()
    expect(decodeShareCode('AgEB')).toBeNull() // version 2
    expect(decodeShareCode('AQAB')).toBeNull() // width 0
    expect(decodeShareCode('AR8fAA')).toBeNull() // 31x31 is too large
  })

  it('uses a default title when none is given', () => {
    expect(decodeShareCode(encodeShareCode({ title: '  ', solution: [[true]] }))?.title).toBe(
      '分享的題目',
    )
  })

  it('refuses to encode sizes it cannot decode', () => {
    expect(() => encodeShareCode({ title: '', solution: [] })).toThrow()
    const big = Array.from({ length: 31 }, () => Array(31).fill(true))
    expect(() => encodeShareCode({ title: '', solution: big })).toThrow()
  })
})

describe('hashShareCode', () => {
  it('is stable and differs between codes', async () => {
    const { hashShareCode } = await import('@/algorithms/shareCode')
    expect(hashShareCode('abc')).toBe(hashShareCode('abc'))
    expect(hashShareCode('abc')).not.toBe(hashShareCode('abd'))
    expect(hashShareCode('abc')).toBe(0x1a47e90b)
  })
})
