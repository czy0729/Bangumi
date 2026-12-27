/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 星芒粒子参数
 */
import type { Animated } from 'react-native'

export type Props = {
  /** 毫秒时间轴 */
  clock: Animated.Value

  /** 爆发时刻 */
  start: number

  /** 粒子色 */
  color: string

  /** 扩散方向，0 为中心扩散 */
  direction?: -1 | 0 | 1

  /** 图层边长 */
  size?: number
}
