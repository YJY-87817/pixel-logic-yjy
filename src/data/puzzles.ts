import type { PuzzleDefinition, PuzzleSource } from '@/types/game'
import { loadPuzzles } from './puzzleLoader'

/**
 * Built-in puzzles. `#` = filled, `.` = empty.
 * Every puzzle must have exactly one solution: check new ones before adding them.
 */
export const PUZZLE_SOURCES: readonly PuzzleSource[] = [
  {
    id: 'heart-5',
    title: '愛心',
    difficulty: 'easy',
    rows: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  },
  {
    id: 'diamond-5',
    title: '菱形',
    difficulty: 'easy',
    rows: ['..#..', '.###.', '##.##', '.###.', '..#..'],
  },
  {
    id: 'cat-10',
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
    id: 'squares-10',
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
    id: 'house-15',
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
    id: 'spiral-15',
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
