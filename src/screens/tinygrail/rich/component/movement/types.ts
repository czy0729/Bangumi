/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:55:00
 *
 * 排名变化徽标参数
 */
import type { TextStyle } from '@types'

export type Props = {
  /** 昨日排名 */
  lastIndex: number

  /** 当前排名 */
  rank: number

  /** 徽标样式 */
  style?: TextStyle
}
