/*
 * @Author: czy0729
 * @Date: 2026-12-24 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富行参数
 */
import type { TinygrailWealthFunds, TinygrailWealthItem } from '@types'

export type ItemProps = {
  /** 榜单玩家 */
  item: TinygrailWealthItem

  /** 榜单排名 */
  rank: number

  /** 页签路由键 */
  tabKey: string

  /** 榜单更新时间 */
  updated: string

  /** 当前用户冻结来源 */
  funds: TinygrailWealthFunds | null

  /** 构成条满宽基准 */
  max: number
}
