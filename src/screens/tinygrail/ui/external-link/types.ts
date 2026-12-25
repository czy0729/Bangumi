/*
 * @Author: czy0729
 * @Date: 2026-12-25 06:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 06:00:00
 *
 * 角色外文本链接参数
 */
import type { StyleProp, ViewStyle } from 'react-native'
import type { Navigation } from '@types'

export type Props = {
  navigation?: Navigation
  /** 跳转地址, 缺省时禁用且不显示下划线 */
  href?: string
  /** 链接文案 */
  title?: string
  /** 附加禁用态 */
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}
