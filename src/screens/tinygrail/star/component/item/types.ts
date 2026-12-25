/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:20:00
 */
import type { TinygrailItem, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 榜单条目 */
  item: TinygrailItem

  /** 卡片宽度 */
  width: number

  /** 非持仓弱化显示 */
  dimmed?: boolean

  /** 一行 4 列的紧凑字号 */
  compact?: boolean

}>
