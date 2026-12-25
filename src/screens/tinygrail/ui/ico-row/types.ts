/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 15:30:00
 *
 * ICO 榜单条目类型
 */
import type { EventType, Id, TinygrailItem } from '@types'

/** ICO 条目派生展示指标 */
export type IcoFacts = {
  level: number
  listingLevel: number
  invested: string
  raised: string
  users: string
  highlight: boolean
  price: string
  amount: string
  fundTarget: string
  fundGap: string
  fundPercent: number
  userTarget: string
  userGap: string
  userPercent: number
}

export type Props = Omit<TinygrailItem, 'id' | 'monoId' | 'type'> & {
  /** 项类型 */
  type?: string | number

  /** 角色 Id */
  id: Id

  /** 角色 Id, 缺省时回退 id */
  monoId?: Id

  /** 列表序号 */
  index?: number

  /** 卡片布局 */
  card?: boolean

  /** 我的持仓注入金额 */
  invested?: number

  /** 批量编辑中 */
  editing?: boolean

  /** 批量编辑选中态 */
  selected?: boolean

  /** 点击埋点事件 */
  event?: EventType
}
