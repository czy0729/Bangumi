/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 竞拍公示排序与汇总
 */
import { calculateMedian } from '@utils'

import type { AuctionsSort, Ctx } from '../../types'

type AuctionItem = Ctx['$']['auctionList']['list'][number]

/** 按当前排序项返回新列表 */
export function sortAuctions(list: readonly AuctionItem[], sort: AuctionsSort) {
  const result = [...list]
  if (sort === '出价') {
    return result.sort((a, b) => b.price - a.price)
  }
  if (sort === '数量') {
    return result.sort((a, b) => b.amount - a.amount)
  }
  if (sort === '成交') {
    return result.sort((a, b) => {
      if (a.state === 1 && b.state !== 1) return -1
      if (a.state !== 1 && b.state === 1) return 1
      if (a.state === 1 && b.state === 1) {
        if (a.amount !== b.amount) return b.amount - a.amount
        return a.price - b.price
      }
      return a.amount * a.price - b.amount * b.price
    })
  }
  return result.reverse()
}

/** 成功竞拍人数、总价、均价与中位价 */
export function getAuctionSummary(list: readonly AuctionItem[]) {
  let count = 0
  let price = 0
  let amount = 0
  const success = list.filter(item => item.state === 1)
  success.forEach(item => {
    count += 1
    price += item.amount * item.price
    amount += item.amount
  })
  return {
    count,
    amount,
    avg: Math.floor(amount ? price / amount : 0),
    median: calculateMedian(success.map(item => [item.price, item.amount]))
  }
}

/** 本周参考均价 */
export function getCurrentPrice({ rank, extra, price, assets, sacrifices }: Ctx['$']['topWeek']) {
  if (!rank) return 0
  return Math.floor((extra + price * sacrifices) / assets) + 1
}
