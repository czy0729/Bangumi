/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 *
 * 共享切面细进度条参数
 */
import type { StyleProp, ViewStyle } from 'react-native'
import type { ColorValue } from '@types'

export type Props = {
  /** 百分比 0~100 */
  percent: number

  /** 填充色 */
  color: ColorValue

  style?: StyleProp<ViewStyle>
}
