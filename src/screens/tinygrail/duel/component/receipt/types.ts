/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 奖励明细参数
 */
import type { Bonus } from '../../types'

export type Props = {
  /** 奖励列表 */
  bonus: Bonus

  /** 消耗费用 */
  fee: number

  /** 持有股份 */
  held: number

  /** 净变化 */
  net: number
}
