/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索联想: 关键词规范化与索引构建
 */
import { SEARCH_SUBSTRINGS } from '@stores/calendar/onair'
import { asc, t2s } from '@utils'
import { logger } from '@utils/dev'
import { decode, get } from '@utils/thirdParty/protobuf'
import { loadJSON } from '@assets/json'
import {
  CHUNK_SIZE,
  COMPONENT,
  cache,
  indexedStores,
  indexMeta,
  rawKeys,
  rawStores
} from './ds'

import type { SearchCat, SubjectId } from '@types'
import type { SubjectTitle, SubStrings } from './types'

/** 搜索关键词规范化（繁转简、统一大写、移除空格） */
export function normalizeSearch(value: string) {
  return t2s(value).toLocaleUpperCase().replace(/\s+/g, '')
}

/** 分类归一化为实际落库的存储 key */
export function getStoreKey(cat: SearchCat): SearchCat {
  return cat === 'subject_1' || cat === 'subject_4' || cat === 'subject_6' ? cat : 'subject_2'
}

/**
 * 分片构建分类词条的搜索索引
 * @param cat 目标分类
 * @param gen 当前构建代际标识
 * @returns Promise<boolean> 表示当前代际是否顺利构建完成
 */
export function buildIndexAsync(cat: SearchCat, gen: number): Promise<boolean> {
  const key = getStoreKey(cat)
  const raw = rawStores[key] || {}
  const entries = Object.entries(raw)
  if (!entries.length) {
    logger.warn(COMPONENT, 'buildIndexAsync', cat, '跳过，无原始数据')
    return Promise.resolve(false)
  }

  logger.log(COMPONENT, 'buildIndexAsync', cat, `开始构建，共 ${entries.length} 条`)

  const index: SubStrings = {}
  let offset = 0
  let lastProgress = 0
  const startTime = Date.now()

  return new Promise(resolve => {
    function processChunk() {
      // 防重入：若代际已落后（用户切换了分类），回传 false 废弃当前链路
      if (gen !== cache.generation) {
        logger.warn(COMPONENT, 'buildIndexAsync', cat, '被新代际覆盖，已终止')
        resolve(false)
        return
      }

      const end = Math.min(offset + CHUNK_SIZE, entries.length)
      for (let i = offset; i < end; i++) {
        const [title, id] = entries[i]
        index[title] = { id, norm: normalizeSearch(title) }
      }
      offset = end

      if (offset < entries.length) {
        setTimeout(processChunk, 16)

        const progress = Math.floor((offset / entries.length) * 100)
        if (progress >= lastProgress + 25) {
          lastProgress = progress
          logger.log(COMPONENT, 'buildIndexAsync', cat, `${progress}%`)
        }
      } else {
        if (gen === cache.generation) {
          indexedStores[key] = index

          // 一次性预计算: 按键长升序的 key 与标题→id 映射, 供搜索热路径直接使用
          const sortedKeys = Object.keys(index)
          sortedKeys.sort((a, b) => asc(a.length, b.length))
          const idMap: Record<SubjectTitle, SubjectId> = {}
          for (const title of sortedKeys) idMap[title] = index[title].id
          indexMeta[key] = { sortedKeys, idMap }

          logger.success(
            COMPONENT,
            'buildIndexAsync',
            cat,
            `构建完成，耗时 ${Date.now() - startTime}ms`
          )
          resolve(true)
        } else {
          logger.warn(COMPONENT, 'buildIndexAsync', cat, '被新代际覆盖，已终止')
          resolve(false)
        }
      }
    }
    processChunk()
  })
}

/** 确保指定分类的静态原始数据已加载到内存中 */
export async function ensureRawLoaded(cat: SearchCat) {
  const key = getStoreKey(cat)

  // 按实际落库分类判断, 防止 subject_all/subject_3/user/catalog 等共用 subject_2 的分类重复加载
  if (Object.keys(rawStores[key] || {}).length) return

  if (key === 'subject_1') {
    rawStores.subject_1 = await loadJSON('substrings/book')
    rawKeys.subject_1 = Object.keys(rawStores.subject_1)
    logger.success(COMPONENT, 'ensureRawLoaded', cat, key, `${rawKeys.subject_1.length} 条`)
    return
  }

  if (key === 'subject_4') {
    rawStores.subject_4 = await loadJSON('substrings/game')
    rawKeys.subject_4 = Object.keys(rawStores.subject_4)
    logger.success(COMPONENT, 'ensureRawLoaded', cat, key, `${rawKeys.subject_4.length} 条`)
    return
  }

  if (key === 'subject_6') {
    rawStores.subject_6 = await loadJSON('substrings/real')
    rawKeys.subject_6 = Object.keys(rawStores.subject_6)
    logger.success(COMPONENT, 'ensureRawLoaded', cat, key, `${rawKeys.subject_6.length} 条`)
    return
  }

  await decode('bangumi-data')

  const map: Record<string, SubjectId> = {}
  get('bangumi-data').forEach(item => {
    map[item.c || item.j] = item.id
  })

  Object.entries(SEARCH_SUBSTRINGS).forEach(([id, item]) => {
    if (item.title) map[item.title] = Number(id)
  })

  rawStores.subject_2 = {
    ...map,
    ...(await loadJSON('substrings/anime')),
    ...(await loadJSON('substrings/alias'))
  }
  rawKeys.subject_2 = Object.keys(rawStores.subject_2)
  logger.success(COMPONENT, 'ensureRawLoaded', cat, key, `${rawKeys.subject_2.length} 条`)
}
