/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import type { ViewStyle } from '@types'
import type { Props as MarksProps } from '../types'

export type Props = Pick<MarksProps, 'onAddSymbolText'> & {
  /** 标记文本 */
  text: string

  /** 按钮样式 */
  style?: ViewStyle
}
