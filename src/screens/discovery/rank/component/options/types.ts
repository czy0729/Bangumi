/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 排行榜设置选项
 */
import type { Ctx, RankOptions, RankType } from '../../types'
import type { FILTERS } from './ds'

export type Props = {
  kind: 'pagination' | 'continuous' | 'list' | 'grid'
  title: string
  active: boolean
  onSelect: (kind: Props['kind']) => void
}

export type FilterProps = Pick<Ctx, '$'> & {
  row: (typeof FILTERS)[RankType][number]
  value: string
  width: number
}

export type ChipProps = Pick<Props, 'active'> &
  Pick<FilterProps, 'width' | 'row'> & {
    index: number
    onSelect: (index: number) => void
  }

export type FiltersProps = Pick<Ctx, '$'> & {
  pending: Partial<RankOptions> | null
}
