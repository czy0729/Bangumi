/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:48:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 */
import type { TextStyle } from '@types'

export type Props = {
  style?: TextStyle
  size?: number

  /** 覆盖默认行高（默认等于宝石边长） */
  lineHeight?: number

  value: string | number
}
