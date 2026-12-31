import { describe, expect, it } from 'vitest'
import { generateClues } from '@/algorithms/clueGenerator'
import { solvePuzzle } from '@/algorithms/puzzleSolver'
import { isSolved } from '@/algorithms/puzzleValidator'
import { loadPuzzles, parsePuzzleSource } from '@/data/puzzleLoader'
import { getPuzzleById, PUZZLE_SOURCES, puzzles } from '@/data/puzzles'
import type { CellState, PuzzleSource } from '@/types/game'

describe('parsePuzzleSource', () => {
  it('converts # and . into a boolean matrix with sizes', () => {
    const p = parsePuzzleSource({
      id: 'a',
      title: 'A',
      rows: ['#.', '.#', '##'],
    })
    expect(p.width).toBe(2)
    expect(p.height).toBe(3)
    expect(p.solution).toEqual([
      [true, false],
      [false, true],
      [true, true],
    ])
  })

  it('rejects unknown characters', () => {
    expect(() => parsePuzzleSource({ id: 'a', title: 'A', rows: ['#x'] })).toThrow(
      /invalid character/,
    )
  })
})

describe('loadPuzzles', () => {
  const ok: PuzzleSource = { id: 'a', title: 'A', rows: ['#.', '.#'] }

  it('rejects ragged rows', () => {
    expect(() => loadPuzzles([{ ...ok, rows: ['#.', '#'] }])).toThrow(/row 1/)
  })

  it('rejects duplicate ids', () => {
    expect(() => loadPuzzles([ok, ok])).toThrow(/duplicate/)
  })
})

describe('built-in puzzles', () => {
  it('has 200 puzzles covering 5x5 through 25x25', () => {
    expect(puzzles.length).toBe(200)
    expect(
      puzzles.every((p) => p.width >= 5 && p.width <= 25 && p.height >= 5 && p.height <= 25),
    ).toBe(true)
    const sizes = new Set(puzzles.map((p) => `${p.width}x${p.height}`))
    for (const size of ['5x5', '10x10', '15x15', '20x20', '25x25']) expect(sizes).toContain(size)
  })

  it.each([
    ['p06', '蝸牛', 15, 15],
    ['p11', '船錨', 10, 10],
    ['p17', '鯊魚', 20, 16],
    ['p44', '閃電', 10, 10],
    ['p45', '海龜', 10, 10],
    ['p67', '小提琴', 20, 20],
    ['p69', '狐狸頭', 20, 20],
    ['p70', '雙峰山', 20, 20],
    ['p75', '馬頭', 18, 19],
    ['p130', '火焰', 7, 7],
    ['p136', '雪花', 11, 11],
    ['p137', '螃蟹', 10, 10],
    ['p138', '降落傘', 11, 11],
    ['p139', '遊戲手把', 11, 11],
    ['p140', '麥克風', 7, 9],
    ['p141', '雨靴', 11, 10],
    ['p142', '啞鈴', 11, 6],
    ['p143', '羽毛', 10, 10],
    ['p144', '直升機', 11, 10],
    ['p145', '潛水艇', 14, 9],
    ['p146', '孔雀', 11, 11],
    ['p147', '蠍子', 12, 12],
    ['p148', '草莓', 9, 9],
    ['p149', '澆花壺', 12, 10],
    ['p150', '馬蹄鐵', 9, 9],
    ['p181', '鎖頭', 9, 10],
    ['p182', '冰棒', 8, 12],
    ['p183', '骰子', 10, 10],
    ['p184', '蠟燭', 9, 14],
    ['p185', '櫻桃', 13, 12],
    ['p186', '鴨子', 14, 12],
    ['p187', '兔子', 11, 14],
    ['p188', '熊貓', 13, 12],
    ['p189', '南瓜燈', 15, 12],
    ['p190', '電視機', 13, 12],
    ['p191', '鬧鐘', 15, 15],
    ['p192', '放大鏡', 14, 15],
    ['p193', '盆栽', 11, 14],
    ['p194', '風車', 17, 19],
    ['p195', '槌子', 13, 13],
    ['p196', '檯燈', 13, 15],
    ['p197', '椅子', 10, 13],
    ['p198', '小豬', 15, 13],
    ['p199', '巫師帽', 17, 14],
    ['p200', '長頸鹿', 14, 21],
  ])('%s is the curated %s puzzle at its documented size', (id, title, width, height) => {
    const puzzle = getPuzzleById(id)
    expect(puzzle).toBeDefined()
    expect(puzzle).toMatchObject({ title, width, height })
  })

  it.each(PUZZLE_SOURCES.map((s) => [s.id]))('%s has clues consistent with its solution', (id) => {
    const p = getPuzzleById(id)!
    const clues = generateClues(p.solution)
    expect(clues.rows).toHaveLength(p.height)
    expect(clues.columns).toHaveLength(p.width)
    const filled = p.solution.flat().filter(Boolean).length
    const sum = (lines: number[][]) => lines.flat().reduce((a, b) => a + b, 0)
    expect(sum(clues.rows)).toBe(filled)
    expect(sum(clues.columns)).toBe(filled)
    expect(filled).toBeGreaterThan(0)
  })

  it('has at most one blank line around each picture', () => {
    const padded = puzzles.filter((p) => {
      const rows = p.solution.map((row) => row.some(Boolean))
      const columns = p.solution[0]!.map((_, c) => p.solution.some((row) => row[c]))
      const outer = (lines: boolean[]) =>
        lines.indexOf(true) + (lines.length - 1 - lines.lastIndexOf(true))
      return outer(rows) + outer(columns) > 1
    })
    expect(padded.map((p) => p.id)).toEqual([])
  })

  it('accepts its own solution as solved', () => {
    for (const p of puzzles) {
      const board = p.solution.map((row) => row.map((v): CellState => (v ? 'filled' : 'unknown')))
      expect(isSolved(board, p.solution)).toBe(true)
    }
  })

  it('keeps levels ordered by board size', () => {
    const areas = puzzles.map((p) => p.width * p.height)
    expect(areas).toEqual([...areas].sort((a, b) => a - b))
  })

  it('every puzzle has exactly one solution, equal to the stored answer', () => {
    const bad: string[] = []
    for (const puzzle of puzzles) {
      const result = solvePuzzle(generateClues(puzzle.solution))
      if (result.status !== 'unique') bad.push(`${puzzle.id}: ${result.status}`)
      else if (JSON.stringify(result.solutions[0]) !== JSON.stringify(puzzle.solution)) {
        bad.push(`${puzzle.id}: different solution`)
      }
    }
    expect(bad).toEqual([])
  }, 120_000)

  it('does not contain duplicate answer grids, including rotated or mirrored copies', () => {
    const answers = new Map<string, string>()
    const duplicates: string[] = []

    for (const puzzle of puzzles) {
      const source = puzzle.solution.map((row) => row.map((filled) => (filled ? '#' : '.')))
      const variants: string[] = []

      for (let mirrored = 0; mirrored < 2; mirrored++) {
        let matrix = mirrored
          ? source.map((row) => [...row].reverse())
          : source.map((row) => [...row])
        for (let rotation = 0; rotation < 4; rotation++) {
          variants.push(matrix.map((row) => row.join('')).join('/'))
          matrix = matrix[0]!.map((_, column) => matrix.map((row) => row[column]!).reverse())
        }
      }

      const answer = variants.sort()[0]!
      const previousId = answers.get(answer)
      if (previousId) duplicates.push(`${previousId}, ${puzzle.id}`)
      else answers.set(answer, puzzle.id)
    }

    expect(duplicates).toEqual([])
  })

  it('returns undefined for an unknown id', () => {
    expect(getPuzzleById('nope')).toBeUndefined()
  })
})
