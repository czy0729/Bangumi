/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:38:10
 *
 * 运行时缓存清理: 只清可重建缓存
 */
jest.mock('@components/image/image', () => ({
  clearMemoryCache: jest.fn()
}))
jest.mock('@utils/match', () => ({
  clearMatchCache: jest.fn()
}))

import { clearMemoryCache } from '@components/image/image'
import { logger } from '@utils/dev'
import { clearMatchCache } from '@utils/match'
import {
  FIND_SUBJECT_CN_CACHE_MAP,
  FIND_SUBJECT_JP_CACHE_MAP,
  GET_AVATAR_CACHE_MAP,
  NSFW_CACHE_MAP,
  X18S_CACHE_MAP
} from '../../app/ds'
import { cacheManager } from '../../cache'
import { clearRuntimeCaches, logRuntimeCacheSizes } from '../index'

describe('logRuntimeCacheSizes', () => {
  it('输出各运行时缓存的条目数', () => {
    FIND_SUBJECT_CN_CACHE_MAP.set('a', 'b')
    GET_AVATAR_CACHE_MAP.set('u', 'https://x')

    logRuntimeCacheSizes('t')

    expect(logger.info).toHaveBeenCalledWith('@utils/memory', 't', {
      findSubjectCn: 1,
      findSubjectJp: 0,
      getAvatar: 1,
      nsfw: 0,
      x18s: 0
    })
  })
})

describe('clearRuntimeCaches', () => {
  it('清空可重建缓存并交给图片引擎释放', () => {
    cacheManager.set('k', 1)
    FIND_SUBJECT_JP_CACHE_MAP.set('a', 'b')
    NSFW_CACHE_MAP.set(1, true)
    X18S_CACHE_MAP.set('1', true)

    clearRuntimeCaches()

    expect(cacheManager.get('k')).toBeUndefined()
    expect(FIND_SUBJECT_CN_CACHE_MAP.size).toBe(0)
    expect(FIND_SUBJECT_JP_CACHE_MAP.size).toBe(0)
    expect(GET_AVATAR_CACHE_MAP.size).toBe(0)
    expect(NSFW_CACHE_MAP.size).toBe(0)
    expect(X18S_CACHE_MAP.size).toBe(0)
    expect(clearMatchCache).toHaveBeenCalledTimes(1)
    expect(clearMemoryCache).toHaveBeenCalledTimes(1)
  })
})
