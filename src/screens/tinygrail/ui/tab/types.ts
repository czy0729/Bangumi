/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 文字导航项参数
 */
import type { ViewStyle } from '@types'

export type Props = {
  /** 标题文本 */
  label: string

  /** 数量次级文字 */
  count?: string | number

  /** 自定义容器样式 */
  style?: ViewStyle

  /** 标题字号, 不传用默认 15; 紧凑分区可传更小字号并自适应收窄 */
  labelSize?: number

  /** 是否选中 */
  selected: boolean

  /** 是否显示选中星标, 默认 true */
  showIndicator?: boolean

  /** 是否禁用 */
  disabled?: boolean

  /** 点击切换 */
  onPress: () => void
}
