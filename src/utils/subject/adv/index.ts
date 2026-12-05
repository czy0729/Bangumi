/*
 * @Author: czy0729
 * @Date: 2022-09-22 03:34:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-13 02:27:58
 */
import { ensureRecordLimit } from '../../cache'
import { getTimestamp } from '../../index'
import { decode, get } from '../../thirdParty/protobuf'
import { SEARCH_RESULT_LIMIT, SORT } from '../anime'
import {
  ADV_COLLECTED,
  ADV_DEV,
  ADV_DEV_ALIAS,
  ADV_DEV_MAP,
  ADV_NSFW,
  ADV_PLATFORM,
  ADV_PLATFORM_MAP,
  ADV_PLAYTIME_MAP,
  ADV_SORT,
  ADV_TAGS,
  ADV_YEAR
} from './ds'
import { createFacetCounter } from '../facet'
import { FACET_DIMS } from './facet'

import type { SubjectId } from '@types'
import type { CompressedItem, Finger, Item, Query, SearchResult, UnzipItem } from './types'

export * from './counts'
export { ADV_COLLECTED, ADV_DEV, ADV_DEV_MAP, ADV_NSFW, ADV_PLATFORM, ADV_SORT, ADV_TAGS, ADV_YEAR }

/** 开发商筛选: 名 → 可命中的 d 集合 (d 为 ADV_DEV 的 1-based 下标), 别名同组共享 */
const DEV_MATCH: Record<string, number[]> = {}
Object.keys(ADV_DEV_MAP).forEach(name => {
  DEV_MATCH[name] = [ADV_DEV_MAP[name]]
})
ADV_DEV_ALIAS.forEach(group => {
  const nums = group.filter(name => name in ADV_DEV_MAP).map(name => ADV_DEV_MAP[name])
  if (nums.length < 2) return

  group.forEach(name => {
    DEV_MATCH[name] = nums
  })
})

/** 标签筛选: 名 → 可命中的 ta 下标 (下标 0 合法, 不可用 indexOf 真值判断) */
const TAG_MATCH: Record<string, number> = {}
ADV_TAGS.forEach((tag, index) => {
  TAG_MATCH[tag] = index
})

/** 缓存搜索结果 */
const SEARCH_CACHE: Record<Finger, SearchResult> = {}

let adv: Item[] = []

/** v7.1.0 后取消 OTA */
function getData(): Item[] {
  return adv
}

/** 初始化数据 */
export async function init() {
  if (adv.length) return

  await decode('adv')
  adv = get('adv') || []
}

/** 根据 index 选一项 */
export function pick(index: number): Item {
  init()
  return getData()[index]
}

/** 根据条目 id 查询一项 */
export function findADV(id: SubjectId): Item {
  init()
  return getData().find(item => item.i == id)
}

/** @deprecated 根据条目 id 查询一项 */
export function find(id: SubjectId): UnzipItem {
  init()
  return unzip(getData().find(item => item.i == id) as unknown as CompressedItem | undefined)
}

/** 只返回下标数组对象 */
export function search(query: Query, max: number = SEARCH_RESULT_LIMIT): SearchResult {
  init()

  // 查询指纹
  const finger = JSON.stringify(query || {})

  // 截断长度参与缓存键: 否则先缓存的默认上限结果会覆盖后续更小的 max
  const cacheKey = max === SEARCH_RESULT_LIMIT ? finger : `${finger}|${max}`
  const { tag, platform, year, dev, playtime, cn, x, sort } = query || {}

  if (sort !== '随机' && SEARCH_CACHE[cacheKey]) {
    return SEARCH_CACHE[cacheKey]
  }

  let _list = []
  let yearReg: RegExp
  if (year) {
    yearReg = new RegExp(year === '2000以前' ? '^(2000|1\\d{3})' : `^(${year})`)
  }

  const tagIndex = tag ? TAG_MATCH[tag] : undefined
  const platformIndex = platform ? ADV_PLATFORM_MAP[platform] : undefined

  const data = getData()
  data.forEach((item, index) => {
    let match = true
    if (match && tag) match = typeof tagIndex === 'number' && !!item.ta?.includes(tagIndex)
    if (match && platform) {
      match = typeof platformIndex === 'number' && !!item.pl?.includes(platformIndex)
    }
    if (match && year) match = yearReg.test(item.en)
    if (match && dev) match = DEV_MATCH[dev]?.includes(item.d) ?? false
    if (match && playtime) {
      match = playtime === '不明' ? !item.t : item.t === ADV_PLAYTIME_MAP[playtime]
    }
    if (match && cn) {
      if (cn === '有') {
        match = item.cn >= 1
      } else if (cn === '无') {
        match = !item.cn
      } else {
        // 未知取值不应落空成「命中全部」
        match = false
      }
    }
    /** 分级: 限制 = nsfw 已打标, 未知 = 未打标 (bgm 未标记的条目实际分级未知) */
    // x: '限制' = NSFW, '未知' = 全年龄; 未知取值不应落空成「命中全部」
    if (match && x) {
      match = x === '限制' ? item.x === 1 : x === '未知' ? !item.x : false
    }
    if (match) _list.push(index)
  })

  switch (sort) {
    case '发行':
      _list = _list.sort((a, b) => SORT.begin(data[a], data[b], 'en'))
      break

    case '排名':
      _list = _list.sort((a, b) => SORT.rating(data[a], data[b], 's', 'r'))
      break

    case '评分人数':
      _list = _list.sort((a, b) => SORT.total(data[a], data[b], 'l'))
      break

    case '随机':
      _list = _list.sort(() => SORT.random())
      break

    default:
      break
  }

  _list = _list.slice(0, max)

  const result: SearchResult = {
    list: _list,
    pagination: {
      page: 1,
      pageTotal: 1
    },
    _finger: finger,
    _loaded: getTimestamp()
  }
  SEARCH_CACHE[cacheKey] = result
  ensureRecordLimit(SEARCH_CACHE, 50)

  return result
}

/** @deprecated 转换压缩数据的 key 名 */
export function unzip(item: CompressedItem | undefined): UnzipItem {
  return {
    id: item?.id || 0,
    length: item?.l || 0,
    title: item?.t || '',
    cover: item?.c || '',
    dev: item?.d || 0,
    time: item?.en || '',
    score: item?.sc || 0,
    rank: item?.r || 0,
    total: item?.o || 0
  }
}

/** 条件分面计数 (数据未就绪时返回 null, 展示层回落 counts.ts 静态分布) */
export const facetCounts = createFacetCounter(() => adv, FACET_DIMS).counts
