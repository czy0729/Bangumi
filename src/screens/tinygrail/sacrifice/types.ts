/*
 * @Author: czy0729
 * @Date: 2022-11-11 05:28:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 资产重组数据类型
 */
import type { Characters } from '@stores/tinygrail/types'
import type { MonoId, WithNavigation } from '@types'
import type { TABS } from './refine'
import type Store from './store'
import type { AUCTIONS_SORT_DS, SECTIONS, TEMPLES_SORT_DS, USERS_SORT_DS } from './ds'

export type Section = typeof SECTIONS[number]

export type SectionControls = {
  onSelect: (section: Section) => void
  current: Section
}

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type Params = {
  monoId: MonoId
  form?: string
  _props: Partial<Characters>
}

export type RefineTab = typeof TABS[number]

export type AuctionsSort = typeof AUCTIONS_SORT_DS[number]

export type TemplesSort = typeof TEMPLES_SORT_DS[number]

export type UsersSort = typeof USERS_SORT_DS[number]

export type { BoardMember } from '@stores/tinygrail/types'

/** 通天塔的可选档位与当前值 */
export type RankStep = {
  rank: number
  distance: number
  text: string | number
  rate: string
  totalRate: string | number
}

/** 上周竞拍汇总 */
export type AuctionSummary = {
  total: number
  count: number
  amount: number
  totalAmount?: number
  avg: number
  median: number
  current: number
}