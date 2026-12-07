import type { Clues } from '@/types/game'
import { EMPTY, FILLED, propagate, solveLine, UNKNOWN, type SolverCell } from './puzzleSolver'

export interface StepCell {
  row: number
  col: number
  filled: boolean
}

/** One explained deduction. */
export type SolutionStep =
  /** Line solving: everything this row or column's clue forces, given what is known. */
  | { kind: 'line'; axis: 'row' | 'col'; index: number; clue: number[]; cells: StepCell[] }
  /**
   * Proof by contradiction: assuming the other value for `cell` makes some line impossible,
   * so the cell must have this value.
   */
  | { kind: 'contradiction'; cells: [StepCell] }
  /** Logic ran out within the limits: the remaining cells come from the answer. */
  | { kind: 'reveal'; cells: StepCell[] }

export interface ExplainLimits {
  /**
   * Cells to test by contradiction before revealing the rest. The built-in puzzles need at
   * most about 50; 400 keeps even hard 25×25 drawings around 0.2s on the main thread.
   */
  maxProbes?: number
}

type Grid = SolverCell[][]

/**
 * A human-followable path to the solution. Uses line solving first; when that stalls,
 * finds one cell whose opposite value leads to a contradiction; repeats. If neither helps
 * (puzzles that need deeper guessing), the rest is revealed from `solution`.
 */
export function explainSolution(
  clues: Clues,
  solution: readonly (readonly boolean[])[],
  limits: ExplainLimits = {},
): SolutionStep[] {
  const height = clues.rows.length
  const width = clues.columns.length
  const maxProbes = limits.maxProbes ?? 400
  const grid: Grid = Array.from({ length: height }, () => Array<SolverCell>(width).fill(UNKNOWN))
  const steps: SolutionStep[] = []
  let probes = 0

  const lineStep = (axis: 'row' | 'col', index: number): boolean => {
    const line = axis === 'row' ? grid[index]! : grid.map((row) => row[index]!)
    const clue = axis === 'row' ? clues.rows[index]! : clues.columns[index]!
    const solved = solveLine(line, clue)
    if (!solved) return false
    const cells: StepCell[] = []
    solved.forEach((value, i) => {
      if (value === UNKNOWN || value === line[i]) return
      const row = axis === 'row' ? index : i
      const col = axis === 'row' ? i : index
      grid[row]![col] = value
      cells.push({ row, col, filled: value === FILLED })
    })
    if (cells.length > 0) steps.push({ kind: 'line', axis, index, clue: [...clue], cells })
    return cells.length > 0
  }

  /** Line-solve until stuck, rows and columns in turn, each changing line as its own step. */
  const lineSolveAll = () => {
    let progress = true
    while (progress) {
      progress = false
      for (let r = 0; r < height; r++) if (lineStep('row', r)) progress = true
      for (let c = 0; c < width; c++) if (lineStep('col', c)) progress = true
    }
  }

  const unknownCells = () =>
    grid.flatMap((row, r) => row.flatMap((v, c) => (v === UNKNOWN ? [[r, c] as const] : [])))

  /** A cell whose opposite value contradicts the clues, with its forced value. */
  const findContradiction = (): StepCell | null => {
    for (const [r, c] of unknownCells()) {
      for (const assumed of [FILLED, EMPTY] as const) {
        if (probes++ >= maxProbes) return null
        const trial = grid.map((row) => [...row])
        trial[r]![c] = assumed
        if (!propagate(trial, clues)) return { row: r, col: c, filled: assumed === EMPTY }
      }
    }
    return null
  }

  lineSolveAll()
  while (unknownCells().length > 0) {
    const forced = findContradiction()
    if (!forced) break
    grid[forced.row]![forced.col] = forced.filled ? FILLED : EMPTY
    steps.push({ kind: 'contradiction', cells: [forced] })
    lineSolveAll()
  }

  const rest = unknownCells().map(([row, col]) => ({ row, col, filled: solution[row]![col]! }))
  if (rest.length > 0) steps.push({ kind: 'reveal', cells: rest })
  return steps
}

/** Board knowledge after the first `count` steps: true filled, false empty, null unknown. */
export function knowledgeAfter(
  steps: readonly SolutionStep[],
  count: number,
  width: number,
  height: number,
): (boolean | null)[][] {
  const known: (boolean | null)[][] = Array.from({ length: height }, () => Array(width).fill(null))
  for (const step of steps.slice(0, count)) {
    for (const cell of step.cells) known[cell.row]![cell.col] = cell.filled
  }
  return known
}

/** Short Traditional Chinese description of a step. */
export function describeStep(step: SolutionStep): string {
  const filled = step.cells.filter((c) => c.filled).length
  const empty = step.cells.length - filled
  const result = [filled ? `${filled} 格填滿` : '', empty ? `${empty} 格空白` : '']
    .filter(Boolean)
    .join('、')
  switch (step.kind) {
    case 'line': {
      const name = step.axis === 'row' ? '列' : '欄'
      return `第 ${step.index + 1} ${name}（提示 ${step.clue.join(' ')}）：依提示與已知格子，可確定 ${result}。`
    }
    case 'contradiction': {
      const { row, col, filled: isFilled } = step.cells[0]
      const opposite = isFilled ? '空白' : '填滿'
      return `假設第 ${row + 1} 列第 ${col + 1} 欄為${opposite}，會讓某列或某欄無法符合提示，所以它是${isFilled ? '填滿' : '空白'}。`
    }
    default:
      return `單靠推理無法在限制內繼續，直接揭示剩下的 ${step.cells.length} 格（${result}）。`
  }
}
