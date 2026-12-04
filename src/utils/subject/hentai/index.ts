/*
 * @Author: czy0729
 * @Date: 2020-07-15 00:12:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-13 02:32:16
 */
import { loadJSON } from '@assets/json'
import { ensureRecordLimit } from '../../cache'
import { getTimestamp } from '../../index'
import { SEARCH_RESULT_LIMIT, SORT } from '../anime'
import {
  HENTAI_BODY,
  HENTAI_CHARA,
  HENTAI_COLLECTED,
  HENTAI_CONTENT,
  HENTAI_JOB,
  HENTAI_SORT,
  HENTAI_TAGS,
  HENTAI_TAGS_MAP,
  HENTAI_YEAR
} from './ds'
import { createFacetCounter } from '../facet'
import { FACET_DIMS } from './facet'

import type { SubjectId } from '@types'
import type { Finger, Item, Query, SearchResult, UnzipItem } from './types'

export * from './counts'
export {
  HENTAI_BODY,
  HENTAI_CHARA,
  HENTAI_COLLECTED,
  HENTAI_CONTENT,
  HENTAI_JOB,
  HENTAI_SORT,
  HENTAI_TAGS,
  HENTAI_TAGS_MAP,
  HENTAI_YEAR
}

/** 缓存搜索结果 */
const SEARCH_CACHE: Record<Finger, SearchResult> = {}
let hentai: Item[] = []
let loaded: boolean = false

/** OTA 感觉体验不太好，而且容易出错，暂时使用本地版本 */
function getData() {
  return hentai
}

/** 初始化番剧数据 */
export async function init() {
  if (loaded) return

  hentai = await loadJSON('thirdParty/h.min')
  loaded = true
}

/** 根据 index 选一项 */
export function pick(index: number): Item {
  init()
  return getData()[index]
}

/** 根据条目 id 查询一项 */
export function findHentai(id: SubjectId): Item {
  init()
  return getData().find(item => item.id == id)
}

/** @deprecated 根据条目 id 查询一项 */
export function find(id: SubjectId): UnzipItem {
  init()
  return unzip(getData().find(item => item.id == id))
}

/** 只返回下标数组对象 */
export function search(query: Query, max: number = SEARCH_RESULT_LIMIT): SearchResult {
  init()

  // 查询指纹
  const finger = JSON.stringify(query || {})

  // 截断长度参与缓存键: 否则先缓存的默认上限结果会覆盖后续更小的 max
  const cacheKey = max === SEARCH_RESULT_LIMIT ? finger : `${finger}|${max}`
  const { year, chara, job, body, content, sort } = query || {}

  if (sort !== '随机' && SEARCH_CACHE[cacheKey]) {
    return SEARCH_CACHE[cacheKey]
  }

  let _list: number[] = []
  let yearReg: RegExp
  if (year) {
    yearReg = new RegExp(year === '2000以前' ? '^(2000|1\\d{3})' : `^(${year})`)
  }

  const data = getData()
  data.forEach((item, index) => {
    let match = true

    if (match && year) match = yearReg.test(item.a)
    if (match && chara) match = item.t?.includes(HENTAI_TAGS_MAP[chara])
    if (match && job) match = item.t?.includes(HENTAI_TAGS_MAP[job])
    if (match && body) match = item.t?.includes(HENTAI_TAGS_MAP[body])
    if (match && content) match = item.t?.includes(HENTAI_TAGS_MAP[content])

    if (match) _list.push(index)
  })

  switch (sort) {
    case '上映时间':
      _list = _list.sort((a, b) => SORT.begin(data[a], data[b], 'a'))
      break

    case '名称':
      _list = _list.sort((a, b) => SORT.name(data[a], data[b], 'f'))
      break

    case '排名':
      _list = _list.sort((a, b) => SORT.rating(data[a], data[b], 's', 'r'))
      break

    case '评分人数':
      _list = _list.sort((a, b) => SORT.total(data[a], data[b], 'n'))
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
export function unzip(item: Item | undefined): UnzipItem {
  return {
    id: item?.id || 0,
    hId: item?.h || 0,
    cn: item?.c || '',
    jp: item?.j || '',
    image: item?.i || '',
    air: item?.a || '',
    ep: item?.e || '',
    score: item?.s || 0,
    rank: item?.r || 0,
    total: item?.n || 0,
    tags: item?.t || []
  }
}

/** 按 HENTAI_TAGS 的分组区间反查标签类型 */
export function getTagType(tag: number) {
  if (tag >= 40) return 'content'
  if (tag >= 25) return 'body'
  if (tag >= 8) return 'job'
  return 'chara'
}

/** 条件分面计数 (数据未就绪时返回 null, 展示层回落 counts.ts 静态分布) */
export const facetCounts = createFacetCounter(() => hentai, FACET_DIMS).counts
