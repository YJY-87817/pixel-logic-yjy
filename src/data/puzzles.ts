import type { PuzzleDefinition, PuzzleSource } from '@/types/game'
import { loadPuzzles } from './puzzleLoader'

/**
 * Built-in puzzles. `#` = filled, `.` = empty.
 * Every puzzle must have exactly one solution: check new ones before adding them.
 * IDs appear in URLs, so they must not hint at the picture; the title is only shown once solved.
 */
export const PUZZLE_SOURCES: readonly PuzzleSource[] = [
  {
    id: 'p01',
    title: '愛心',
    difficulty: 'easy',
    rows: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  },
  {
    id: 'p02',
    title: '菱形',
    difficulty: 'easy',
    rows: ['..#..', '.###.', '##.##', '.###.', '..#..'],
  },
  {
    id: 'p03',
    title: '貓咪',
    difficulty: 'normal',
    rows: [
      '#........#',
      '##......##',
      '###....###',
      '##########',
      '##.####.##',
      '##########',
      '###.##.###',
      '####..####',
      '.########.',
      '..######..',
    ],
  },
  {
    id: 'p04',
    title: '同心方框',
    difficulty: 'normal',
    rows: [
      '##########',
      '#........#',
      '#.######.#',
      '#.#....#.#',
      '#.#.##.#.#',
      '#.#.##.#.#',
      '#.#....#.#',
      '#.######.#',
      '#........#',
      '##########',
    ],
  },
  {
    id: 'p05',
    title: '小屋',
    difficulty: 'hard',
    rows: [
      '.......#.......',
      '......###......',
      '.....#####.....',
      '....#######....',
      '...#########...',
      '..###########..',
      '.#############.',
      '..#.........#..',
      '..#.###.....#..',
      '..#.#.#..##.#..',
      '..#.#.#..##.#..',
      '..#.###.....#..',
      '..#.........#..',
      '..###########..',
      '###############',
    ],
  },
  {
    id: 'p06',
    title: '螺旋',
    difficulty: 'hard',
    rows: [
      '###############',
      '..............#',
      '#############.#',
      '#...........#.#',
      '#.#########.#.#',
      '#.#.......#.#.#',
      '#.#.#####.#.#.#',
      '#.#.#...#.#.#.#',
      '#.#.#.###.#.#.#',
      '#.#.#.....#.#.#',
      '#.#.#######.#.#',
      '#.#.........#.#',
      '#.###########.#',
      '#.............#',
      '###############',
    ],
  },
]

export const puzzles: readonly PuzzleDefinition[] = loadPuzzles(PUZZLE_SOURCES)

export function getPuzzleById(id: string): PuzzleDefinition | undefined {
  return puzzles.find((p) => p.id === id)
}
