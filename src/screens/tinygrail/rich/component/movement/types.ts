/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 16:00:00
 *
 * 排名变化徽标参数
 */
import type { TextStyle } from '@types'

export type Props = {
  /** 对比基准排名 */
  base: number

  /** 当前排名 */
  rank: number

  /** 徽标样式 */
  style?: TextStyle
}
