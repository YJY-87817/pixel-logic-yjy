import type { PuzzleStatus } from '@/types/game'

export const STATUS_LABEL: Readonly<Record<PuzzleStatus, string>> = {
  new: '未玩',
  inProgress: '進行中',
  completed: '已完成',
}
