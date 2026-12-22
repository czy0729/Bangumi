/*
 * @Author: czy0729
 * @Date: 2021-03-07 20:26:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 星级组件参数
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 星数原始值 */
  value?: number

  /** 单个图标尺寸 */
  size?: number

  /** 最大宽度 */
  maxWidth?: number
}>
