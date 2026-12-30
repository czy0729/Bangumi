/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 排行榜设置选项
 */
import type { Ctx, RankOptions, RankType } from '../../types'
import type { FILTERS } from './ds'

export type FilterProps = Pick<Ctx, '$'> & {
  row: (typeof FILTERS)[RankType][number]
  value: string
}

export type FiltersProps = Pick<Ctx, '$'> & {
  pending: Partial<RankOptions> | null
}
