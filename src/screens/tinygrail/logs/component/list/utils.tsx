/*
 * @Author: czy0729
 * @Date: 2024-03-10 16:49:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:30:00
 *
 * 列表项渲染与页签 / 道具筛选
 */
import Item from '../item'

import type { ListEmpty, TinygrailBalanceModel } from '@types'
import type { ItemsType, TabsTitle } from '../../types'
import type { BalanceItem } from './types'

export function renderItem({ item }: { item: TinygrailBalanceModel }) {
  return <Item {...item} />
}

const FILTERS = {
  道具: (item: BalanceItem) => item.desc.includes('使用') || item.desc.includes('受到'),
  卖出: (item: BalanceItem) => item.desc.includes('卖出') && item.change > 0,
  买入: (item: BalanceItem) => item.desc.includes('买入') && item.change < 0,
  圣殿: (item: BalanceItem) =>
    item.desc.includes('融资') ||
    item.desc.includes('固定资产') ||
    item.desc.includes('刮刮乐') ||
    item.desc.startsWith('圣殿对战'),
  竞拍: (item: BalanceItem) => item.desc.includes('竞拍'),
  ICO: (item: BalanceItem) => item.desc.includes('ICO'),
  分红: (item: BalanceItem) => item.desc.includes('分红') || item.desc.includes('奖励'),
  全部: () => true
} as Record<
  TabsTitle,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (item: BalanceItem) => boolean
>

export const filterBalanceList = (
  list: readonly TinygrailBalanceModel[],
  title: TabsTitle,
  itemsType: ItemsType = '全部'
) => {
  const filterFn = FILTERS[title] || FILTERS['全部']
  const filter =
    title === '道具' && itemsType !== '全部'
      ? (item: BalanceItem) => filterFn(item) && item.desc.includes(itemsType)
      : filterFn
  return list.filter(filter)
}

export const createFilteredData = (
  data: ListEmpty<TinygrailBalanceModel>,
  title: TabsTitle,
  itemsType: ItemsType = '全部'
): ListEmpty<TinygrailBalanceModel> => ({
  ...data,
  list: filterBalanceList(data.list, title, itemsType)
})
