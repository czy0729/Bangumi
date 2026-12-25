/*
 * @Author: czy0729
 * @Date: 2026-12-26 04:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:40:00
 *
 * 通天塔页面纯函数工具: 名次分区归一、网格列宽与持仓映射
 */
import { SPACE } from '@tinygrail/ui/theme'
import { BANDS, GRID_GAP, THREE_COLUMN_LIMIT } from './ds'

import type { TempleTone } from '@tinygrail/ui'
import type { TinygrailItem } from '@types'
import type { Band, BandKey, HoldingInfo } from './types'

const MAX_CONTENT_WIDTH = 600
const NARROW_INSET_WIDTH = 360
const DEFAULT_BAND_INDEX = 1

/** 按已持久化的 page / limit 归一归属分区 */
export function getBandByPageLimit(page: number, limit: number): Band {
  const exact = BANDS.find(item => item.page === page && item.limit === limit)
  if (exact) return exact

  const byLimit = BANDS.find(item => item.limit === limit)
  if (byLimit) return byLimit

  return BANDS[page >= 1 && page <= 5 ? page : DEFAULT_BAND_INDEX]
}

/** 分区键查找 */
export function getBandKey(page: number, limit: number): BandKey {
  return getBandByPageLimit(page, limit).key
}

/** 网格列数 (TOP 24 小页 3 列, 100 人分页 4 列) */
export function getGridColumns(limit: number): number {
  return limit <= THREE_COLUMN_LIMIT ? 3 : 4
}

/** 页面内容水平内边距 (与 pageStyles 对齐) */
export function getPageInset(viewportWidth: number): number {
  return viewportWidth < NARROW_INSET_WIDTH ? SPACE.block : SPACE.page
}

/** 网格卡片固定宽度 (maxWidth 600 居中列内计算) */
export function getGridCardWidth(viewportWidth: number, columns: number): number {
  if (columns < 1) return 0
  const contentWidth = Math.min(Math.max(0, viewportWidth), MAX_CONTENT_WIDTH)
  const inset = getPageInset(viewportWidth)
  return Math.max(
    0,
    Math.floor((contentWidth - inset * 2 - GRID_GAP * (columns - 1)) / columns)
  )
}

/** 合并流动持股 (state) 与固定资产 (sacrifices) 映射 */
export function buildHoldingMap(
  charaList: readonly TinygrailItem[] = [],
  templeList: readonly TinygrailItem[] = []
): Record<number, HoldingInfo> {
  const map: Record<number, HoldingInfo> = {}
  charaList.forEach(item => {
    const id = Number(item?.id)
    if (!(id > 0)) return
    const prev = map[id] || { shares: 0, sacrifices: 0 }
    map[id] = { ...prev, shares: prev.shares + (Number(item.state) || 0) }
  })
  templeList.forEach(item => {
    const id = Number(item?.id)
    if (!(id > 0)) return
    const prev = map[id] || { shares: 0, sacrifices: 0 }
    map[id] = { ...prev, sacrifices: prev.sacrifices + (Number(item.sacrifices) || 0) }
  })
  return map
}

/** 是否持有流动股或固定资产 */
export function isHolding(info?: HoldingInfo): boolean {
  return !!info && (info.shares > 0 || info.sacrifices > 0)
}

/** 名次对应塔图外框色: 1-24 彩 / 25-100 紫 / 101-300 金橙 / 301-500 灰 */
export function getRankFrameTone(rank: number): TempleTone {
  if (rank >= 1 && rank <= 24) return 'rainbow'
  if (rank <= 100) return 'violet'
  if (rank <= 300) return 'gold'
  return 'silver'
}

/** 当前塔段最低正星之力 (作为门槛参考, 空列表或无正数返回 0) */
export function minStarForce(list: readonly TinygrailItem[] = []): number {
  let min = 0
  list.forEach(item => {
    const value = Number(item?.starForces)
    if (Number.isFinite(value) && value > 0 && (!min || value < min)) min = value
  })
  return min
}
