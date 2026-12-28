/*
 * @Author: czy0729
 * @Date: 2026-11-28 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-28 21:00:00
 *
 * 排行榜列表数据门控与敏感过滤 (纯函数, 供 computed 与单测使用)
 */
import { x18 } from '@utils'
import { DEFAULT_FILTERS, EMPTY_RANK } from './ds'

import type { SubjectId } from '@types'
import type { ComputedRank, OtaSnapshot, RankOptions } from '../types'

const FILTER_KEYS = Object.keys(DEFAULT_FILTERS) as (keyof typeof DEFAULT_FILTERS)[]

export function hasRankFilters(
  state: typeof DEFAULT_FILTERS,
  pending?: Partial<RankOptions> | null
) {
  return FILTER_KEYS.some(key => (pending?.[key] ?? state[key]) !== DEFAULT_FILTERS[key])
}

export function hasFilterChanges(pending: Partial<RankOptions>) {
  return FILTER_KEYS.some(key => pending[key] !== undefined)
}

/** 只保留与列表不同的选项 */
export function getPendingOptions(
  state: RankOptions,
  pending: Partial<RankOptions> | null,
  patch: Partial<RankOptions>
) {
  const keys = Object.keys(patch) as (keyof RankOptions)[]
  if (!keys.some(key => patch[key] !== (pending?.[key] ?? state[key]))) return pending

  const next = { ...pending, ...patch }
  for (const key of keys) {
    if (next[key] === state[key]) delete next[key]
  }
  return Object.keys(next).length ? next : null
}

/** 敏感条目过滤 (isLimit 用户), 返回过滤后列表与命中数 */
export function filterNSFW<
  T extends {
    id: SubjectId
    nameCn?: string
    name?: string
  }
>(
  list: T[]
): {
  list: T[]
  /** x18 过滤数量 */
  _filter: number
} {
  let _filter = 0

  return {
    list: list.filter(item => {
      const hit = x18(item.id, item.nameCn || item.name)
      if (hit) _filter += 1
      return !hit
    }),
    _filter
  }
}

/**
 * 列表数据门控
 *  - 真实数据未返回: 回退云快照占位, 快照按阅读者自己的限制口径过滤
 *    (上传端统一传原始数据, 游客等受限用户不能看到敏感条目)
 *  - 真实数据已返回: 永远以真实数据为准, 避免快照造成数据二次跳变
 */
export function pickRankList(
  rank: ComputedRank,
  ota: OtaSnapshot | undefined,
  collected: boolean,
  isLimit: boolean = false
): ComputedRank {
  if (!rank._loaded) {
    if (!ota) return EMPTY_RANK

    if (!isLimit) return ota

    const { list, _filter } = filterNSFW(ota.list)
    // 整页命中敏感过滤时占位不再有可展示数据, 如实回退空壳 (loading 保持)
    if (!list.length) return EMPTY_RANK

    return {
      ...ota,
      list,
      _filter
    }
  }

  if (collected) return rank

  return {
    ...rank,
    list: rank.list.filter(item => !item.collected)
  }
}
