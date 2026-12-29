/*
 * @Author: czy0729
 * @Date: 2026-12-29 06:11:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 06:11:14
 *
 * 横向滚动与左拉交接
 */
import { PULL_THRESHOLD } from './ds'

export function getPullDistance(distance: number, delta: number, before: number, remaining: number) {
  'worklet'
  if (distance > 0) return Math.max(0, distance + delta)
  // 交接帧只计入列表滚到底后剩余的位移。
  return remaining <= 1 ? Math.max(0, delta - before) : 0
}

export function shouldOpenMore(distance: number, success: boolean) {
  'worklet'
  return success && distance >= PULL_THRESHOLD
}
