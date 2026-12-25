/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 番市首富数据展示工具
 */
import { _ } from '@stores'
import { date, decimal, formatNumber, getTimestamp, toFixed } from '@utils'
import { COLOR_SECTION } from '@tinygrail/ui'

import type { TinygrailWealthItem, TinygrailWealthSort } from '@types'

export type WealthMetric = 'assets' | 'dividend'

type WealthPartDef = {
  key: string
  label: string
  colors: readonly [string, string]
  getValue: (item: TinygrailWealthItem) => number
}

type WealthPartView = {
  key: string
  label: string
  value: number
  color: string
}

/** 构成色取规范板块色: 可用=翡翠绿、冻结=琥珀金、股票=星辰蓝、圣殿=水晶紫 */
export const ASSET_PARTS: WealthPartDef[] = [
  { key: 'cash', label: '可用余额', colors: COLOR_SECTION.jade, getValue: item => item.balance },
  { key: 'lock', label: '冻结资金', colors: COLOR_SECTION.amber, getValue: item => item.frozen },
  { key: 'stock', label: '股票持仓', colors: COLOR_SECTION.blue, getValue: item => item.stocks },
  { key: 'temple', label: '圣殿资产', colors: COLOR_SECTION.violet, getValue: item => item.temples }
]

export const DIVIDEND_PARTS: WealthPartDef[] = [
  {
    key: 'stockDividend',
    label: '持股股息',
    colors: COLOR_SECTION.blue,
    getValue: item => item.stockDividend
  },
  {
    key: 'templeDividend',
    label: '圣殿股息',
    colors: COLOR_SECTION.violet,
    getValue: item => item.templeDividend
  },
  {
    key: 'taxReturn',
    label: '新股返税',
    colors: COLOR_SECTION.amber,
    getValue: item => item.taxReturn
  }
]

export function wealthSort(tabKey: string): TinygrailWealthSort {
  return tabKey === 'dividend' ? 'dividend' : 'assets'
}

export function wealthParts(metric: WealthMetric, item: TinygrailWealthItem): WealthPartView[] {
  const defs = metric === 'dividend' ? DIVIDEND_PARTS : ASSET_PARTS
  return defs.map(def => ({
    key: def.key,
    label: def.label,
    value: def.getValue(item),
    color: _.select(...def.colors)
  }))
}

/** 流动资产构成 (可用余额 + 冻结资金, 与主数值口径一致) */
export function liquidParts(item: TinygrailWealthItem): WealthPartView[] {
  return [
    {
      key: 'cash',
      label: '可用余额',
      value: item.balance,
      color: _.select(...COLOR_SECTION.jade)
    },
    {
      key: 'lock',
      label: '冻结资金',
      value: item.frozen,
      color: _.select(...COLOR_SECTION.amber)
    }
  ]
}

export function wealthTotal(metric: WealthMetric, item: TinygrailWealthItem) {
  if (metric === 'dividend') return item.share
  return item.balance + item.frozen + item.stocks + item.temples
}

export function percent(value: number, total: number) {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) return '—'
  return `${Number(toFixed((value / total) * 100, 1))}%`
}

export function compactAmount(value: number) {
  return decimal(Number(value) || 0)
}

/** 金额固定两位小数 */
export function fullAmount(value: number) {
  return formatNumber(Number(value) || 0, 2)
}

/** 参考价固定两位小数, 不超过两位 */
export function fullPrice(value: number) {
  return formatNumber(Number(value) || 0, 2)
}

export function formatQuantity(value: number) {
  const count = Number(value) || 0
  return Number.isInteger(count) ? formatNumber(count, 0) : formatNumber(count, 2)
}

export function formatUpdated(updated: string) {
  if (!updated) return '—'
  return date('Y-m-d H:i', getTimestamp(updated))
}

export function rankChange(lastIndex: number, rank: number) {
  if (!rank || rank <= 0) return null
  return (Number(lastIndex) || 0) - rank
}
