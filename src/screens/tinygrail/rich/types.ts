/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:52:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富页面类型
 */
import type { TinygrailWealthFunds, TinygrailWealthItem, WithNavigation } from '@types'
import type Store from './store'
import type { WealthMetric } from './utils'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type WealthDetail = {
  /** 玩家数据 */
  item: TinygrailWealthItem

  /** 明细主指标 */
  mode: WealthMetric

  /** 榜单更新时间 */
  updated: string

  /** 当前用户冻结来源 */
  funds: TinygrailWealthFunds | null

  /** 是否显示排名规则 */
  rules: boolean
}
