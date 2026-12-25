/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 07:00:00
 *
 * 折叠渐变卡片参数
 */
import type { ReactNode } from 'react'
import type { LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native'

export type Props = {
  /** 板块标题 */
  title: string

  /** 标题行右侧摘要文本 */
  summary?: string

  /** 标题行右侧关键数据或徽标 */
  extra?: ReactNode

  /** 是否展开 */
  expanded: boolean

  /** 点击标题折叠或展开 */
  onPress: () => void

  /** 展开后的内容 */
  children?: ReactNode

  /** 卡片外底部附加内容 */
  footer?: ReactNode

  /** 外层页面区样式 */
  style?: StyleProp<ViewStyle>

  /** 外层布局回调 */
  onLayout?: (event: LayoutChangeEvent) => void
}
