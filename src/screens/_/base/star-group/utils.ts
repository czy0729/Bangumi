/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分按钮组纯计算
 */
import { CELL_WIDTH, ITEMS } from './ds'

/** 横向位置对应 1-10 分，清除独立操作 */
export function getDragScore(x: number) {
  return Math.max(1, Math.min(ITEMS.length * 2, Math.floor((x * 2) / CELL_WIDTH) + 1))
}

/** 点击已填满的星切至半星，其余补满 */
export function getTapScore(current: number, x: number) {
  const full = Math.ceil(getDragScore(x) / 2) * 2
  return current >= full ? full - 1 : full
}

/** 固定宽度裁剪层从星形左侧滑入 */
export function getFillOffset(score: number, item: number) {
  'worklet'
  return Math.min(0, Math.max(-1, score / 2 - item)) * CELL_WIDTH
}
