import type { GameData, PuzzleDefinition } from '@/types/game'

export interface AchievementStatus {
  id: string
  icon: string
  title: string
  description: string
  current: number
  target: number
  unlocked: boolean
}

interface Definition {
  id: string
  icon: string
  title: string
  description: string
  /** Progress toward the goal, from saved data. */
  progress: (data: GameData, puzzles: readonly PuzzleDefinition[]) => [number, number]
}

const completed = (data: GameData, list: readonly PuzzleDefinition[]) =>
  list.filter((p) => data.records[p.id] !== undefined).length

const bySize = (puzzles: readonly PuzzleDefinition[], size: number) =>
  puzzles.filter((p) => p.width === size && p.height === size)

/** Goals stay reachable however many puzzles the library holds. */
const SIZE_GOAL = 50
const TOTAL_GOAL = 500

/** Achievements are computed from saved data, so they never drift out of sync with it. */
export const ACHIEVEMENTS: readonly Definition[] = [
  {
    id: 'first-clear',
    icon: '🎉',
    title: '初次完成',
    description: '完成任何一個內建關卡。',
    progress: (d, p) => [Math.min(completed(d, p), 1), 1],
  },
  {
    id: 'size-5-collector',
    icon: '🌱',
    title: '5×5 收集家',
    description: `完成 ${SIZE_GOAL} 個 5×5 關卡。`,
    progress: (d, p) => [Math.min(completed(d, bySize(p, 5)), SIZE_GOAL), SIZE_GOAL],
  },
  {
    id: 'size-10-collector',
    icon: '🌿',
    title: '10×10 收集家',
    description: `完成 ${SIZE_GOAL} 個 10×10 關卡。`,
    progress: (d, p) => [Math.min(completed(d, bySize(p, 10)), SIZE_GOAL), SIZE_GOAL],
  },
  {
    id: 'clear-500',
    icon: '🏆',
    title: '五百關達人',
    description: `累計完成 ${TOTAL_GOAL} 個內建關卡。`,
    progress: (d, p) => [Math.min(completed(d, p), TOTAL_GOAL), TOTAL_GOAL],
  },
  {
    id: 'size-25-no-hint',
    icon: '🧠',
    title: '25×25 不靠提示',
    description: '不使用提示完成一個 25×25 關卡。',
    progress: (d, p) => [
      p.some((x) => x.width === 25 && x.height === 25 && d.records[x.id]?.bestSeconds !== undefined)
        ? 1
        : 0,
      1,
    ],
  },
  {
    id: 'big-board',
    icon: '🗺',
    title: '大棋盤征服者',
    description: '完成一個 25×25 關卡。',
    progress: (d, p) => [
      Math.min(
        completed(
          d,
          p.filter((x) => x.width >= 25),
        ),
        1,
      ),
      1,
    ],
  },
  {
    id: 'speed-5',
    icon: '⚡',
    title: '閃電手',
    description: '不使用提示，在 30 秒內完成一個 5×5 關卡。',
    progress: (d, p) => [
      p.some((x) => x.width === 5 && (d.records[x.id]?.bestSeconds ?? Infinity) <= 30) ? 1 : 0,
      1,
    ],
  },
  {
    id: 'creator',
    icon: '🎨',
    title: '創作者',
    description: '在關卡編輯器畫出自己的第一個關卡。',
    progress: (d) => [
      Object.values(d.custom).some((c) => c.rows.some((r) => r.includes('#'))) ? 1 : 0,
      1,
    ],
  },
]

export function evaluateAchievements(
  data: GameData,
  puzzles: readonly PuzzleDefinition[],
): AchievementStatus[] {
  return ACHIEVEMENTS.map(({ progress, ...info }) => {
    const [current, target] = progress(data, puzzles)
    return { ...info, current, target, unlocked: target > 0 && current >= target }
  })
}
