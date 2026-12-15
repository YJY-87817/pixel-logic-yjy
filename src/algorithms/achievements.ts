import type { GameData, PuzzleDefinition } from '@/types/game'
import { computeStreaks } from './daily'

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
    id: 'size-5-all',
    icon: '🌱',
    title: '5×5 全收集',
    description: '完成所有 5×5 關卡。',
    progress: (d, p) => [completed(d, bySize(p, 5)), bySize(p, 5).length],
  },
  {
    id: 'size-10-all',
    icon: '🌿',
    title: '10×10 全收集',
    description: '完成所有 10×10 關卡。',
    progress: (d, p) => [completed(d, bySize(p, 10)), bySize(p, 10).length],
  },
  {
    id: 'all-clear',
    icon: '🏆',
    title: '全部制霸',
    description: '完成所有內建關卡。',
    progress: (d, p) => [completed(d, p), p.length],
  },
  {
    id: 'size-25-no-hint',
    icon: '🧠',
    title: '25×25 不靠提示',
    description: '不使用提示完成一個 25×25 關卡。',
    progress: (d, p) => [
      p.some(
        (x) =>
          x.width === 25 &&
          x.height === 25 &&
          d.records[x.id]?.bestSeconds !== undefined,
      )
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
    id: 'daily-7',
    icon: '📅',
    title: '每日七連',
    description: '每日挑戰連續完成 7 天。',
    progress: (d) => [Math.min(computeStreaks(Object.keys(d.daily), '0000-00-00').best, 7), 7],
  },
  {
    id: 'random-10',
    icon: '🎲',
    title: '隨機玩家',
    description: '累計完成 10 題隨機題目。',
    progress: (d) => [
      Math.min(
        Object.values(d.randomStats).reduce((sum, s) => sum + s.completed, 0),
        10,
      ),
      10,
    ],
  },
  {
    id: 'endless-10',
    icon: '♾',
    title: '無盡十題',
    description: '無盡模式一輪連續解 10 題。',
    progress: (d) => [Math.min(d.endless.best, 10), 10],
  },
  {
    id: 'timed-15',
    icon: '⏱',
    title: '極限挑戰',
    description: '在限時模式中成功完成一題 15×15。',
    progress: (d) => [Math.min(d.timed[15]?.successes ?? 0, 1), 1],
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
