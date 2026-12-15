/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import type { ComponentProps } from 'react'
import type { Button } from '@components'
import type { EventKeys, TextStyle, ViewStyle } from '@types'

export type Props = {
  /** 菜单数据 */
  data: string[]

  /** 弹出层容器样式 */
  style: ViewStyle

  /** 按钮样式 */
  btnStyle: ViewStyle

  /** 按钮文字样式 */
  textStyle: TextStyle

  /** 按钮类型 */
  type: ComponentProps<typeof Button>['type']

  /** 按钮文案 */
  label: string

  /** 当前输入框值 */
  value: string

  /** 埋点 id */
  hm: EventKeys

  /** 选中回调 */
  onSelect: (label: string) => void

  /** 选中后聚焦搜索框 */
  onFocus: () => void
}
