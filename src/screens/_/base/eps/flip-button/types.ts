/*
 * @Author: czy0729
 * @Date: 2026-07-25 20:09:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:08:21
 */
import type { TextStyle } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'
import type { ButtonProps } from '@components'
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  styleText: TextStyle | false
  type?: ButtonProps['type']
  text: number
  onAnimated?: () => void
}>

/** 翻转动画样式参数 */
export type UseFlipStyleOptions = {
  /** 翻转进度 (0 为正面, 1 为背面) */
  activeRef: SharedValue<number>

  /** 是否为翻转前的一面 */
  isBefore: boolean

  /** 按钮高度 */
  height: number
}
