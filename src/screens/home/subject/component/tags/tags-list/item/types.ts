/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:20:40
 *
 * 标签列表项属性
 */
import type { ViewStyle } from '@types'

/** 标签列表项属性 */
export type Props = {
  /** 标签名 */
  name: string

  /** 收藏数 */
  count: string

  /** 是否第三方标签, 取 meta 样式 */
  meta?: boolean

  /** 是否已收藏该标签 */
  isSelected?: boolean

  /** 是否显示排名百分比代替收藏数 */
  showTyperank: boolean

  /** 排名数据是否已就绪 */
  loaded: boolean

  /** 标签块样式 */
  style: ViewStyle

  /** 选中样式 */
  selectedStyle: ViewStyle

  /** 第三方标签样式 */
  metaStyle: ViewStyle

  /** 跳转回调 */
  onNavigate: (name: string, showTyperank: boolean) => void
}
