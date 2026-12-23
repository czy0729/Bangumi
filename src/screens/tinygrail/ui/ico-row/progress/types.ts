/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * ICO 细进度条类型
 */
import type { StyleProp, ViewStyle } from 'react-native'

export type Props = {
  percent: number
  color: string
  style?: StyleProp<ViewStyle>
}
