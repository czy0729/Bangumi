/*
 * @Author: czy0729
 * @Date: 2021-03-07 20:26:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 00:00:00
 *
 * 星级组件参数
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 星数原始值 */
  value?: number

  /** 单个图标尺寸 */
  size?: number

  /** 可用宽度, 超出时末位以省略号收尾 */
  width?: number
}>
