/*
 * @Author: czy0729
 * @Date: 2019-11-17 14:24:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 竞拍公示汇总与排序
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import List from './list'
import { getAuctionSummary, getCurrentPrice, sortAuctions } from './utils'

import type { ReactNode } from 'react'
import type { Ctx } from '../../types'

type Props = {
  /** 列表顶部内容 */
  header?: ReactNode
}

function AuctionList({ header }: Props) {
  const { $ } = useStore<Ctx>()
  const list = sortAuctions($.auctionList.list, $.state.auctionsSort)
  const { count, amount, avg, median } = getAuctionSummary(list)
  const current = getCurrentPrice($.topWeek)

  return (
    <List
      header={header}
      list={list}
      total={list.length}
      count={count}
      amount={amount}
      avg={avg}
      median={median}
      current={current}
    />
  )
}

export default observer(AuctionList)
