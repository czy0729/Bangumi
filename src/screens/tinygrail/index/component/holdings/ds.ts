/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页持仓交易类型
 */
import type { TradeType } from '../menus/types'

export const TRADES: { title: string; type: TradeType }[] = [
  { title: '买单', type: 'bid' },
  { title: '卖单', type: 'asks' },
  { title: '拍卖', type: 'auction' }
]
