/*
 * @Author: czy0729
 * @Date: 2026-08-11 00:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import type { Animated } from 'react-native'
import type { Props as SkeletonProps } from '../types'

export type Props = Required<Pick<SkeletonProps, 'width' | 'duration'>> & {
  /** 渐变色标 */
  colors: NonNullable<SkeletonProps['shimmerColors']>
}

export type ShimmerLoop = {
  /** 扫光周期 */
  duration: number

  /** 同周期共享进度 */
  progress: Animated.Value

  /** 活跃实例数 */
  count: number

  /** 原生循环 */
  animation?: Animated.CompositeAnimation
}

/** undefined 表示系统动态效果设置尚未返回 */
export type ActivityListener = (active: boolean | undefined) => void

export type ShimmerPage = {
  /** 页面焦点 */
  focused: boolean

  /** 当前页面的骨架订阅 */
  listeners: Set<ActivityListener>

  /** 移除导航监听 */
  dispose: () => void
}
