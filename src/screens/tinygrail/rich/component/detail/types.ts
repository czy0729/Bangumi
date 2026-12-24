/*
 * @Author: czy0729
 * @Date: 2026-12-25 01:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:20:00
 *
 * 明细弹窗类型
 */
import type { TinygrailWealthLots, UserId } from '@types'

export type LotsKind = 'stocks' | 'temples'

export type LotsState = {
  kind: LotsKind
  page: number
  loading: boolean
  data: TinygrailWealthLots | null
  error: boolean
}

export type LotsPanelProps = {
  /** 明细类型 */
  kind: LotsKind

  /** 明细状态 */
  lots: LotsState

  /** 榜单快照时间 */
  updated: string

  /** 榜单玩家用户名 */
  owner: UserId

  /** 读取指定页 */
  onLoad: (kind: LotsKind, page: number) => void

  /** 榜单快照过期时重新加载榜单 */
  onReloadBoard: () => void
}

export type PartRowProps = {
  /** 构成分项 */
  part: {
    key: string
    label: string
    value: number
    color: string
  }

  /** 构成总额 */
  total: number

  /** 是否展开 */
  open?: boolean

  /** 是否可展开 */
  expandable?: boolean

  /** 点击切换 */
  onPress?: () => void
}
