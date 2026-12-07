import type { Clues } from '@/types/game'

/** Solver cell knowledge: unknown, known filled, known empty. */
export const UNKNOWN = 0
export const FILLED = 1
export const EMPTY = 2
export type SolverCell = typeof UNKNOWN | typeof FILLED | typeof EMPTY

/** Clue for the solver: `[0]` (an empty line) becomes no runs at all. */
function normalizeClue(clue: readonly number[]): number[] {
  return clue.filter((n) => n > 0)
}

/**
 * Everything that can be deduced about one line on its own: for each cell, whether it is
 * filled in every placement of the runs that fits what is already known, empty in every
 * placement, or either. Returns `null` when no placement fits (a contradiction).
 *
 * Works by dynamic programming over (cell, run) states, so long lines with many small runs
 * stay fast.
 */
export function solveLine(
  line: readonly SolverCell[],
  clue: readonly number[],
): SolverCell[] | null {
  const runs = normalizeClue(clue)
  const n = line.length
  const k = runs.length

  // Cells that are known empty, as a prefix count, to test "no empty cell in [a, b)" in O(1).
  const emptyBefore = new Int32Array(n + 1)
  for (let i = 0; i < n; i++) emptyBefore[i + 1] = emptyBefore[i]! + (line[i] === EMPTY ? 1 : 0)
  const canPlaceRun = (start: number, length: number) =>
    start + length <= n &&
    emptyBefore[start + length]! - emptyBefore[start]! === 0 &&
    (start + length === n || line[start + length] !== FILLED)

  // memo[i * (k + 1) + j]: runs j.. fit in cells i.. (-1 unknown, 0 no, 1 yes)
  const memo = new Int8Array((n + 2) * (k + 1)).fill(-1)
  const fits = (i: number, j: number): boolean => {
    if (i >= n) return j === k
    const key = i * (k + 1) + j
    const cached = memo[key]!
    if (cached !== -1) return cached === 1
    let ok = false
    if (line[i] !== FILLED && fits(i + 1, j)) ok = true
    if (!ok && j < k && canPlaceRun(i, runs[j]!) && fits(i + runs[j]! + 1, j + 1)) ok = true
    memo[key] = ok ? 1 : 0
    return ok
  }
  if (!fits(0, 0)) return null

  const canFill = new Uint8Array(n)
  const canEmpty = new Uint8Array(n)
  const visited = new Uint8Array((n + 2) * (k + 1))
  const stack: [number, number][] = [[0, 0]]
  while (stack.length > 0) {
    const [i, j] = stack.pop()!
    if (i >= n) continue
    const key = i * (k + 1) + j
    if (visited[key]) continue
    visited[key] = 1
    if (line[i] !== FILLED && fits(i + 1, j)) {
      canEmpty[i] = 1
      stack.push([i + 1, j])
    }
    if (j < k) {
      const length = runs[j]!
      if (canPlaceRun(i, length) && fits(i + length + 1, j + 1)) {
        for (let c = i; c < i + length; c++) canFill[c] = 1
        if (i + length < n) canEmpty[i + length] = 1
        stack.push([i + length + 1, j + 1])
      }
    }
  }

  return Array.from(line, (_, i): SolverCell => {
    if (canFill[i] && !canEmpty[i]) return FILLED
    if (canEmpty[i] && !canFill[i]) return EMPTY
    return UNKNOWN
  })
}

type Grid = SolverCell[][]

/**
 * Apply line solving to every row and column until nothing changes.
 * Returns false on a contradiction. Mutates `grid`.
 */
export function propagate(grid: Grid, clues: Clues): boolean {
  const height = clues.rows.length
  const width = clues.columns.length
  const dirtyRows = new Set<number>(Array.from({ length: height }, (_, r) => r))
  const dirtyCols = new Set<number>(Array.from({ length: width }, (_, c) => c))

  while (dirtyRows.size > 0 || dirtyCols.size > 0) {
    for (const r of dirtyRows) {
      dirtyRows.delete(r)
      const solved = solveLine(grid[r]!, clues.rows[r]!)
      if (!solved) return false
      for (let c = 0; c < width; c++) {
        if (grid[r]![c] !== solved[c]) {
          grid[r]![c] = solved[c]!
          dirtyCols.add(c)
        }
      }
    }
    for (const c of dirtyCols) {
      dirtyCols.delete(c)
      const column = grid.map((row) => row[c]!)
      const solved = solveLine(column, clues.columns[c]!)
      if (!solved) return false
      for (let r = 0; r < height; r++) {
        if (column[r] !== solved[r]) {
          grid[r]![c] = solved[r]!
          dirtyRows.add(r)
        }
      }
    }
  }
  return true
}

export type SolveStatus = 'unique' | 'multiple' | 'none' | 'aborted'

export interface SolveResult {
  status: SolveStatus
  /** Up to `maxSolutions` solutions found, as `true` = filled. */
  solutions: boolean[][][]
  /** Search nodes used; line solving alone uses one. */
  nodes: number
}

export interface SolveLimits {
  /** Stop after this many solutions (2 is enough to tell unique from multiple). */
  maxSolutions?: number
  /** Give up after this many search nodes, so very hard puzzles cannot freeze the page. */
  maxNodes?: number
}

/**
 * Count the solutions of a puzzle given only its clues: line solving, then backtracking
 * on an undecided cell when line solving gets stuck.
 */
export function solvePuzzle(clues: Clues, limits: SolveLimits = {}): SolveResult {
  const maxSolutions = limits.maxSolutions ?? 2
  const maxNodes = limits.maxNodes ?? 20000
  const height = clues.rows.length
  const width = clues.columns.length
  const solutions: boolean[][][] = []
  let nodes = 0
  let aborted = false

  const search = (grid: Grid) => {
    if (solutions.length >= maxSolutions || aborted) return
    nodes += 1
    if (nodes > maxNodes) {
      aborted = true
      return
    }
    if (!propagate(grid, clues)) return
    const target = findBranchCell(grid)
    if (!target) {
      solutions.push(grid.map((row) => row.map((cell) => cell === FILLED)))
      return
    }
    for (const value of [FILLED, EMPTY] as const) {
      const next = grid.map((row) => [...row])
      next[target[0]]![target[1]] = value
      search(next)
      if (solutions.length >= maxSolutions || aborted) return
    }
  }

  search(Array.from({ length: height }, () => Array<SolverCell>(width).fill(UNKNOWN)))

  let status: SolveStatus
  if (solutions.length >= 2) status = 'multiple'
  else if (aborted) status = 'aborted'
  else status = solutions.length === 1 ? 'unique' : 'none'
  return { status, solutions, nodes }
}

/** Undecided cell in the row with the fewest undecided cells, for a small search tree. */
function findBranchCell(grid: Grid): [number, number] | null {
  let best: [number, number] | null = null
  let bestCount = Infinity
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r]!
    let count = 0
    let first = -1
    for (let c = 0; c < row.length; c++) {
      if (row[c] === UNKNOWN) {
        count += 1
        if (first < 0) first = c
      }
    }
    if (count > 0 && count < bestCount) {
      bestCount = count
      best = [r, first]
    }
  }
  return best
}
