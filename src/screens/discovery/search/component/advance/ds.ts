/*
 * @Author: czy0729
 * @Date: 2024-01-09 04:17:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索联想索引: 单例缓存与构建状态
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

import type { JSONMono } from '@assets/json/types'
import type { SearchCat } from '@types'
import type { IndexMeta, RawSubStrings, SubjectTitle, SubStrings } from './types'

export const COMPONENT = rc(PARENT, 'Advance')

/** 单次联想结果上限 */
export const MAX_LEN = 10

/** 索引分片大小 */
export const CHUNK_SIZE = 1000

export const MEMO = new Map<string, SubjectTitle[]>()
export const MEMO_MONO = new Map<string, JSONMono>()

export const rawStores: Partial<Record<SearchCat, RawSubStrings>> = {
  subject_1: {}, // 书籍
  subject_4: {}, // 游戏
  subject_6: {}, // 三次元
  subject_2: {} // 动画及其他通用分类
}

export const indexedStores: Partial<Record<SearchCat, SubStrings>> = {
  subject_1: {},
  subject_4: {},
  subject_6: {},
  subject_2: {}
}

export const indexingStatus: Partial<Record<SearchCat, 'none' | 'indexing' | 'done'>> = {
  subject_1: 'none',
  subject_4: 'none',
  subject_6: 'none',
  subject_2: 'none'
}

/** 各分类原始数据的 key 缓存, 避免降级匹配时每次按键全量 Object.keys */
export const rawKeys: Partial<Record<SearchCat, string[]>> = {}

/** 索引构建完成后一次性预计算的排序 key 与标题→id 映射 */
export const indexMeta: Partial<Record<SearchCat, IndexMeta>> = {}

/** 索引构建代际与人物词库缓存 */
export const cache = {
  generation: 0,
  mono: [] as (JSONMono[number] & { norm: string })[]
}
