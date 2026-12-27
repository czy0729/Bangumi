/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 角色持仓合并与资产指标
 */
import { decimal, formatNumber, toFixed } from '@utils'
import { M, TINYGRAIL_CALCULATE_TEMPLE_TYPE, TINYGRAIL_CALCULATE_TYPE } from '@constants'
import { calculateRate, calculateTempleRate } from '@tinygrail/_/utils'
import { summarizeEntries } from '@tinygrail/ui/tree-map/utils'
import { LOW_VALUE } from './ds'

import type { TinygrailCalculateType, TinygrailItem } from '@types'
import type { Entry } from '@tinygrail/ui/tree-map/types'
import type { Holding, Scope } from './types'

export function validMetric(scope: Scope, value: unknown): TinygrailCalculateType {
  const options = scope === 'temple' ? TINYGRAIL_CALCULATE_TEMPLE_TYPE : TINYGRAIL_CALCULATE_TYPE
  return options.find(item => item.value === value)?.value ?? 'rateWeek'
}

export function mergeHoldings(
  stocks: TinygrailItem[],
  temples: TinygrailItem[],
  valhall: boolean = false
) {
  const holdings = new Map<number, Holding>()
  for (const stock of stocks) {
    const id = Number(stock.id)
    if (!id) continue
    // 英灵殿经过 toCharacter，涨跌幅已经是百分数。
    holdings.set(id, {
      id,
      stock: valhall ? { ...stock, fluctuation: stock.fluctuation / 100 } : stock,
      name: stock.name,
      icon: stock.icon,
      price: stock.current || undefined
    })
  }
  for (const temple of temples) {
    const id = Number(temple.id)
    if (!id || !(temple.assets > 0)) continue
    const item = holdings.get(id)
    holdings.set(id, {
      ...item,
      id,
      temple,
      name: item?.name || temple.name,
      icon: item?.icon || temple.icon,
      cover: temple.cover,
      price: item?.price ?? (temple.current || undefined)
    })
  }
  return Array.from(holdings.values())
}

export function holdingValue(item: Holding, scope: Scope, metric: TinygrailCalculateType) {
  const { stock, temple } = item
  const shares = scope !== 'temple' && stock?.state > 0 ? Number(stock.state) : 0
  const assets = scope !== 'mono' && temple?.assets > 0 ? Number(temple.assets) : 0
  if (!shares && !assets) return 0
  switch (metric) {
    case 'amount':
      return shares + assets
    case 'value':
      return item.price == null ? NaN : (shares + assets / 2) * item.price
    case 'rateWeek':
    case 'rate': {
      const liquid = shares ? calculateRate(stock.rate, stock.rank, stock.stars) : 0
      const fixed = assets
        ? calculateTempleRate(
            temple.rate,
            temple.rank,
            temple.stars,
            temple.cLevel ?? stock?.level ?? temple.level,
            temple.refine
          )
        : 0
      const week = shares * liquid + assets * fixed
      return metric === 'rate' ? week / (shares + assets) : week
    }
    case 'market':
      return stock?.marketValue ?? 0
    case 'fluctuation':
      return Math.abs(stock?.fluctuation ?? 0) * 100
    default:
      return stock?.[metric] ?? 0
  }
}

export function formatMetric(
  amount: number,
  metric: TinygrailCalculateType,
  direction?: Entry['direction'],
  full: boolean = false
) {
  const shares = metric === 'amount' || metric === 'total' || metric === 'change'
  const digits = shares ? 0 : 2
  const text = full
    ? formatNumber(amount, digits)
    : amount >= M
      ? decimal(amount)
      : toFixed(amount, digits)
  if (metric === 'fluctuation') {
    const sign = direction === 'up' ? '+' : direction === 'down' ? '-' : ''
    return `${sign}${text}%`
  }
  return shares ? `${text}股` : `₵${text}`
}

export function summarizeHoldings(
  holdings: Holding[],
  scope: Scope,
  metric: TinygrailCalculateType,
  hidden: number[],
  hideLow: boolean
) {
  const excluded = new Set(hidden)
  const entries: Entry[] = []
  let lowCount = 0
  let missing = 0
  for (const item of holdings) {
    if (excluded.has(item.id)) continue
    const amount = holdingValue(item, scope, metric)
    if (!Number.isFinite(amount)) {
      if (metric === 'value') missing++
      continue
    }
    if (amount <= 0) continue
    if (hideLow) {
      const value = holdingValue(item, scope, 'value')
      if (!Number.isFinite(value)) missing++
      else if (value < LOW_VALUE) {
        lowCount++
        continue
      }
    }
    entries.push({
      id: item.id,
      name: item.name || `#${item.id}`,
      avatar: scope === 'temple' ? item.cover : item.icon || item.cover,
      amount,
      direction: metric === 'fluctuation' ? (item.stock.fluctuation > 0 ? 'up' : 'down') : undefined
    })
  }
  const summary = summarizeEntries(entries, true)
  for (const node of summary.nodes) node.valueText = formatMetric(node.amount, metric, node.direction)
  if (summary.other) summary.other.valueText = formatMetric(summary.other.amount, metric)
  return { ...summary, lowCount, missing }
}
