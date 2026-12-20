/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 血条动画工具
 */
import { Easing } from 'react-native'

/** 缓出曲线 */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1)

/** 血量占比，限制在 [0, 1] */
export function getRatio(hp: number, max: number) {
  if (!max) return 0
  return Math.max(0, Math.min(1, hp / max))
}
