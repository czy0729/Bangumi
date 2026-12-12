/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12
 *
 * 第三方标签项属性
 */
import type { ViewStyle } from '@types'

/** 第三方标签项属性 */
export type Props = {
  /** 标签名 */
  tag: string

  /** 标签块样式 */
  style: ViewStyle

  /** 点击回调 */
  onPress: (tag: string) => void
}
