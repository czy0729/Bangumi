/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 页内分区导航参数
 */
import type { Animated, ColorValue } from 'react-native'
import type { ViewStyle } from '@types'

export type SectionNavMode = 'scroll' | 'equal'

export type SectionNavProps<T extends string> = {
  /** 分区列表 */
  sections: readonly T[]

  /** 当前选中分区 */
  current: T

  /** 布局模式, scroll 横向滚动, equal 等宽平铺 */
  mode?: SectionNavMode

  /** equal 模式下跟随滑动的指示器位置 */
  indicatorPosition?: Animated.AnimatedInterpolation<number>

  /** 分区显示标题, 未提供时使用分区键 */
  labels?: Partial<Record<T, string>>

  /** 分区数量次级文字 */
  counts?: Partial<Record<T, string | number>>

  /** 需要在标题前画分隔线的分区 */
  dividerBefore?: readonly T[]

  /** 最大宽度 */
  maxWidth?: number

  /** 分区导航背景 (默认容器色) */
  backgroundColor?: ColorValue

  /** 分区项容器样式 (紧凑标签可收紧水平内边距) */
  tabStyle?: ViewStyle

  /** 分区标题字号, 不传用默认 15 */
  labelSize?: number

  /** 选择分区 */
  onSelect: (section: T) => void
}
