/*
 * @Author: czy0729
 * @Date: 2026-08-18 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-27 20:47:54
 */
import type { MaskColors } from '@components/scroll-view/types'
import type { MaskStyle } from '../types'

import type { ViewStyle } from '@types'

export type MaskGradientProps = {
  /** 定位样式 (上/下/左/右) */
  positionStyle: ViewStyle

  /** 动画样式 */
  animatedStyle: MaskStyle

  /** 渐变颜色 [起点, 中间, 终点] */
  colors: MaskColors

  /** 横向遮罩宽度 */
  width?: number

  /** 纵向遮罩高度 */
  height?: number

  /** 是否反向渐变 */
  reverse?: boolean
}
