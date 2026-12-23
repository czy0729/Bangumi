/*
 * @Author: czy0729
 * @Date: 2026-12-23 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 计数徽标类型
 */
import type { StyleProp, TextStyle } from 'react-native'

export type Tone = 'bid' | 'asks' | 'auction' | 'ico'

export type Props = {
  tone: Tone
  count: number | string
  style?: StyleProp<TextStyle>
}
