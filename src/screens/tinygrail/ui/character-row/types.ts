/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 角色条目类型
 */
import type { EventType, Id, MonoId } from '@types'
import type { TinygrailItem } from '@stores/tinygrail/types'

/** 竞拍进度 */
export type AuctionState = {
  total?: number
  state?: number
  type?: number
}

export type Props = Omit<TinygrailItem, 'id' | 'monoId'> & {
  /** 角色或委托记录 Id */
  id: MonoId

  /** 角色 Id, 缺省时回退 id */
  monoId?: MonoId

  /** 条目类型 */
  type?: string

  /** 列表序号 */
  index?: number

  /** 当前排序字段 */
  sort?: string

  /** 路由复写目标 */
  go?: string

  /** 点击埋点事件 */
  event?: EventType

  /** 上周排名 */
  topWeekRank?: string | number

  /** 取消拍卖 */
  onAuctionCancel?: (id: Id) => void

  /** 显示操作菜单 */
  showMenu?: boolean

  /** 批量编辑时是否选中 */
  selected?: boolean

  /** 批量编辑中, 禁用内部点击反馈 */
  editing?: boolean

  /** 当前竞拍状态 */
  auction?: AuctionState | null
}
