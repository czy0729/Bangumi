/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 数值徽标类型
 */
import type { StyleProp, TextStyle } from 'react-native'

export type BadgeTone = 'neutral' | 'gold' | 'blue' | 'share' | 'asset' | 'danger'

export type Props = {
  tone?: BadgeTone
  size?: number
  lineHeight?: number
  children: string
  style?: StyleProp<TextStyle>
}
