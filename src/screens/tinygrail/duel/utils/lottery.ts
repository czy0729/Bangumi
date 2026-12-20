/*
 * @Author: czy0729
 * @Date: 2026-12-20 00:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战请求号与刮刮乐日榜
 */

import type { Bonus, DuelLotteryRankDetail, DuelLotteryRankUser, DuelReceipt } from '../types'

/** 生成 32 位 hex 请求 id */
export function createRequestId() {
  let id = ''
  while (id.length < 32) {
    id += Math.floor(Math.random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0')
  }
  return id.slice(0, 32)
}

/** 领奖回执转刮刮乐结果列表 */
export function getReceiptBonus(receipt?: DuelReceipt | null): Bonus {
  return (receipt?.rows || [])
    .filter(row => !!row?.card && row.count > 0)
    .map(({ card, count }) => ({
      Amount: count,
      Cover: card.Icon,
      CurrentPrice: card.Price,
      FinancePrice: 0,
      Id: card.Id,
      Level: card.Level,
      Name: card.Name,
      Rate: 0,
      SellAmount: 0,
      SellPrice: 0
    }))
}

/** 领奖回执转刮刮乐日榜详情 */
export function buildDuelLotteryRankDetail(
  receipt?: DuelReceipt | null,
  user?: DuelLotteryRankUser | null
): DuelLotteryRankDetail | null {
  const username = user?.username || ''
  if (!receipt || !username) return null

  const list = getReceiptBonus(receipt)
    .filter(item => item.Amount > 0)
    .map(
      item =>
        [item.Id, item.Cover, item.Name, item.Level, item.CurrentPrice, item.Amount] as [
          number,
          string,
          string,
          number,
          number,
          number
        ]
    )
  if (!list.length) return null

  return {
    price: receipt.fee || 0,
    total: list.reduce((total, item) => total + item[4] * item[5], 0),
    list,
    user: {
      username,
      nickname: user?.nickname || '',
      avatar: typeof user?.avatar === 'string' ? user.avatar : user?.avatar?.large || ''
    }
  }
}
