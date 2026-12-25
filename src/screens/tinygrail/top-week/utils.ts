/*
 * @Author: czy0729
 * @Date: 2026-12-25 09:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 每周萌王塔图筛选、名次外框色与档位权益文案
 */
import type { TempleTone } from '@tinygrail/ui'
import type { TinygrailMyTemple, TinygrailTopWeekItem } from '@types'

type MetricSource = Pick<TinygrailTopWeekItem, 'type' | 'assets' | 'extra' | 'price' | 'sacrifices'>

/** 参与人数: 本周取 type, 往期 (type 恒为 0) 取接口 Assets (往期该字段即人数) */
export function getPeopleCount(
  { type, assets }: Pick<MetricSource, 'type' | 'assets'>,
  history: boolean = false
) {
  return history ? assets || 0 : type || 0
}

/** 塔外金额: 往期取 Price 总额, 本周为均拍价 (extra + price * sacrifices) / assets */
export function getMoneyValue(
  { assets, extra, price, sacrifices }: MetricSource,
  history: boolean = false
) {
  if (history) return Number.isFinite(price) && price > 0 ? price : Number.NaN
  if (!assets || assets <= 0) return Number.NaN
  const value = (extra + price * sacrifices) / assets
  return Number.isFinite(value) ? value : Number.NaN
}

function coverRank(src: string) {
  if (src.includes('/cover/')) return 2
  return !src.includes('lain.bgm.tv') && /^https?:/.test(src) ? 1 : 0
}

/** 从角色圣殿列表挑选自定义塔图, 优先 /cover/ 塔图再按资产排序 */
export function pickTempleCover(list: readonly TinygrailMyTemple[] = []) {
  const candidates = list.filter(item => !!item.cover)
  candidates.sort((a, b) => {
    const rankDiff = coverRank(b.cover || '') - coverRank(a.cover || '')
    if (rankDiff) return rankDiff
    return (b.assets || 0) - (a.assets || 0)
  })
  return candidates[0]?.cover || ''
}

/** 按萌王名次取强制外框色: 1 彩框 / 2–3 紫框 / 4–6 金框 / 7–12 灰框 */
export function getRankFrameTone(rank: number): TempleTone {
  if (rank <= 1) return 'rainbow'
  if (rank <= 3) return 'violet'
  if (rank <= 6) return 'gold'
  return 'silver'
}

/** 名次对应增发股数 */
export function getRewardShares(rank: number) {
  if (rank <= 0) return 0
  return rank <= 3 ? [2000, 1500, 1000][rank - 1] : 500 - 50 * (rank - 4)
}

/** 单名次权益说明 (沿用原文案口径) */
export function getRankRewardMessage(rank: number) {
  const lines = [`增发 ${getRewardShares(rank)}股`]
  if (rank <= 3) lines.push('拍卖失败时资金不会返还')
  lines.push(rank > 3 ? '参与分红' : '不参与分红')
  lines.push(rank <= 6 ? '参与大乐透' : '取消参与大乐透')
  return lines.join('\n')
}