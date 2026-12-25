/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 成员名册项参数
 */
import type { EventType, Navigation } from '@types'

export type Props = {
  navigation?: Navigation
  avatar?: string
  userId?: string
  name?: string
  last?: string
  event?: EventType
  rank?: string | number
  /** 首行值 (金额 / 持股), 不传不渲染值行 */
  value?: string
  valueTone?: 'plain' | 'gold' | 'secondary'
  /** 次行值 (占比 / 股数) */
  secondary?: string
  /** 底部占比条宽度 (0~100) */
  ratio?: number
  /** 最近活跃文案, 传入时替代占比条 */
  note?: string
}
