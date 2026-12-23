/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 角色条目的股息、排序指标与展开详情
 */
import { decimal, formatNumber, toFixed } from '@utils'
import {
  calculateRate,
  calculateTotalRate,
  getCharaItemSortText,
  SORT_DQJ,
  SORT_DQZD,
  SORT_FHL,
  SORT_GX,
  SORT_HYD,
  SORT_PM,
  SORT_SCJ,
  SORT_SSGX,
  SORT_SSSJ,
  SORT_XJB,
  SORT_XX,
  SORT_XZL,
  tinygrailLastDate
} from '@tinygrail/_/utils'

import type { Props } from './types'

function dividend({ rank, rate, stars }: Props) {
  if (stars == null && !(rank > 0 && rank <= 500 && rate > 0)) return '—'
  return toFixed(calculateRate(rate, rank, stars), 1)
}

/** 仅在排序依据没有直接显示时，前置对应的数值。 */
export function metric(item: Props) {
  const { sort, listedDate, total, starForces, rate, stars, lastOrder, marketValue, fluctuation } =
    item
  switch (sort) {
    case SORT_XX.value:
      return `${stars ?? '—'} 星`
    case SORT_XZL.value:
      return `星之力 ${starForces == null ? '—' : formatNumber(starForces, 0)}`
    case SORT_DQZD.value: {
      if (fluctuation == null || fluctuation === '') return '涨跌 —'
      const value = Number(fluctuation) || 0
      return `涨跌 ${value > 0 ? '+' : ''}${toFixed(value, 2)}%`
    }
    case SORT_HYD.value:
      return `活跃度 ${lastOrder ? tinygrailLastDate(lastOrder) : '—'}`
    case SORT_SCJ.value:
      return `${SORT_SCJ.label} ${marketValue == null ? '—' : decimal(marketValue)}`
    case SORT_SSSJ.value:
      return `上市 ${listedDate?.split('T')[0] || '—'}`
    case SORT_FHL.value:
      return `流通量 ${total == null ? '—' : formatNumber(total, 0)}`
    case SORT_GX.value:
      return `基本股息 ${rate == null ? '—' : toFixed(rate, 1)}`
    case SORT_SSGX.value:
      return `实际股息 ${dividend(item)}`
    case SORT_XJB.value:
      return !item.current || dividend(item) === '—'
        ? '性价比 —'
        : String(getCharaItemSortText(item))
    case SORT_PM.value:
    case SORT_DQJ.value:
    default:
      return ''
  }
}

export function dividendText(item: Props, hasMetric: boolean, zeroDash: boolean = false) {
  if (item.sort === SORT_SSGX.value) return ''
  const actual = dividend(item)
  const base = item.rate == null ? null : toFixed(item.rate, 1)
  if (actual === '—') return !hasMetric && base != null ? `基本 ${base}` : ''
  if (hasMetric || base == null || base === actual) return `+${actual}`
  return `+${base} (${zeroDash && Number(actual) === 0 ? '-' : actual})`
}

export function details(item: Props, hasMetric: boolean) {
  const {
    assets,
    sacrifices,
    sort,
    rate,
    state,
    total,
    sa,
    starForces,
    marketValue,
    lastOrder,
    auction
  } = item
  const values: string[] = []
  if (item.type === 'auction') {
    if (lastOrder) values.push(`最近出价 ${tinygrailLastDate(lastOrder)}`)
    if (auction) {
      values.push(
        `竞拍人数 ${auction.state} / 总量 ${formatNumber(auction.type, 0)} / 库存 ${formatNumber(
          auction.total,
          0
        )}`
      )
    }
    if (rate != null) values.push(`基本股息 +${toFixed(rate, 1)}`)
    if (total != null) values.push(`流通量 ${decimal(total)}`)
    if (marketValue != null) values.push(`市值 ${decimal(marketValue)}`)
    return values
  }

  const actual = dividend(item)
  if (
    hasMetric &&
    rate != null &&
    sort !== SORT_GX.value &&
    sort !== SORT_SSGX.value &&
    toFixed(rate, 1) !== actual
  ) {
    values.push(`基本股息 ${toFixed(rate, 1)}`)
  }
  if (state && rate != null) values.push(`基本合计 ${decimal(calculateTotalRate(item, true))}`)
  if (state && actual !== '—') values.push(`股息合计 ${decimal(calculateTotalRate(item))}`)
  if (Number(item.change) >= 10) values.push(`成交量 ${formatNumber(Number(item.change), 0)}`)
  if (item.bids) values.push(`买单 ${decimal(item.bids)}`)
  if (item.asks) values.push(`卖单 ${decimal(item.asks)}`)
  if (assets != null && sacrifices && assets !== sacrifices) {
    values.push(`累计献祭 ${formatNumber(sacrifices, 0)}`)
  }
  if (sa) values.push(`市场献祭 ${decimal(sa)}`)
  if (starForces != null && sort !== SORT_XZL.value) values.push(`星之力 ${decimal(starForces)}`)
  if (total != null && sort !== SORT_FHL.value) values.push(`流通量 ${decimal(total)}`)
  if (marketValue != null) values.push(`市值 ${decimal(marketValue)}`)
  if (lastOrder) values.push(`成交 ${tinygrailLastDate(lastOrder)}`)
  return values
}
