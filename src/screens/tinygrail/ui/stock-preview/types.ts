/*
 * @Author: czy0729
 * @Date: 2026-12-24 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 行情预览组件类型
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 当前价 */
  current?: number

  /** 涨跌幅百分比 */
  fluctuation?: number

  /** 成交量 */
  change?: number

  /** 买单量 */
  bids?: number

  /** 卖单量 */
  asks?: number

  /** ICO 已筹总额, 有值时展示 ICO 进度 */
  users?: number

  /** ICO 目标总额 */
  total?: number

  /** 数据是否已加载 */
  _loaded?: boolean
}>

export type DepthRatio = {
  /** 是否展示盘口深度条 */
  showFloor: boolean

  /** 买单占比 (0-100) */
  bidsPercent: number

  /** 卖单占比 (0-100) */
  asksPercent: number
}
