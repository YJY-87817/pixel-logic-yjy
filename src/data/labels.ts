import type { Difficulty, PuzzleStatus } from '@/types/game'

export const DIFFICULTY_LABEL: Readonly<Record<Difficulty, string>> = {
  easy: '簡單',
  normal: '普通',
  hard: '困難',
}

export const STATUS_LABEL: Readonly<Record<PuzzleStatus, string>> = {
  locked: '未解鎖',
  new: '未玩',
  inProgress: '進行中',
  completed: '已完成',
}
