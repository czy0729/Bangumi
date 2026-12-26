/*
 * @Author: czy0729
 * @Date: 2026-12-26 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:50:00
 *
 * 可展开搜索框参数
 */
import type { StyleProp, ViewStyle } from 'react-native'

export type Props = {
  /** 是否展开输入框 */
  expanded: boolean

  /** 搜索关键词 */
  value?: string

  /** 占位文案 */
  placeholder?: string

  /** 展开 */
  onExpand: () => void

  /** 收起 */
  onCollapse: () => void

  /** 文本变化 */
  onChangeText: (text: string) => void

  /** 提交搜索 */
  onSubmitEditing?: () => void

  /** 外层样式 */
  style?: StyleProp<ViewStyle>
}
