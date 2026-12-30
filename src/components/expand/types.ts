/*
 * @Author: czy0729
 * @Date: 2022-05-31 08:31:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 */
import type { ReactNode } from 'react'
import type { ColorValue, ViewStyle, WithViewStyles } from '@types'

export type ExpandPhase = 'idle' | 'opening' | 'expanded'

export type UseExpandOptions = Pick<Props, 'mode' | 'onExpand' | 'onPress' | 'children'>

export type Props = WithViewStyles<{
  /** 展开箭头容器样式 */
  moreStyle?: ViewStyle

  /** 展开箭头颜色 */
  iconColor?: ColorValue

  /** 比例 */
  ratio?: number

  /** 是否显示渐变 */
  linearGradient?: boolean

  /** 渐变颜色 */
  linearGradientColor?: [string, string, string]

  /** 默认按内容高度折叠，always 固定预览高度并保留展开入口 */
  mode?: 'auto' | 'always'

  /** 用户请求原地展开 */
  onExpand?: () => void

  /** 点击回调替代展开 */
  onPress?: () => void

  /** 按需渲染时，full 表示加载完整内容，不代表已解除裁切 */
  children?: ReactNode | ((full: boolean) => ReactNode)
}>
