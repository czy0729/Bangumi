/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 对战与回放常量
 */
import type { DuelPageStatus, DuelResult } from '../../types'

/** 各阶段主按钮文案 */
export const ACTION_LABELS: Partial<Record<DuelPageStatus, string>> = {
  loading: '正在加载',
  choose: '选择玩法',
  starting: '正在匹配',
  acting: '正在出牌',
  claiming: '正在领奖',
  retry: '原票再战',
  pending: '领取奖励 · 全部保留',
  done: '返回大厅',
  error: '刷新状态'
}

/** 对局结果标题 */
export const RESULTS: Record<DuelResult, string> = {
  win: '胜利',
  lose: '惜败',
  draw: '平局',
  '': '对局结束'
}
