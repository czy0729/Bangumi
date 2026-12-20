/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 血条参数
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number

  /** 主色 */
  color: string

  /** 高度 */
  height?: number

  /** 是否显示高光扫过动画 */
  shimmer?: boolean

  /** 动画起始血量，默认等于 hp */
  initialHp?: number
}>
