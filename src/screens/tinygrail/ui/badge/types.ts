/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 数值徽标类型
 */
import type { ReactNode } from 'react'
import type { StyleProp, TextStyle } from 'react-native'

export type BadgeTone = 'neutral' | 'gold' | 'blue' | 'share' | 'asset' | 'danger'

export type Props = {
  tone?: BadgeTone
  size?: number
  lineHeight?: number
  children?: ReactNode
  /** 前置图标 */
  icon?: ReactNode

  /** 多段值, 用行内分隔条隔开 */
  items?: string[]
  style?: StyleProp<TextStyle>
}
