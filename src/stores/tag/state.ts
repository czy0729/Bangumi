/*
 * @Author: czy0729
 * @Date: 2023-04-25 16:03:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-20 00:56:43
 */
import { observable } from 'mobx'
import { getTimestamp, postTask } from '@utils'
import Store from '@utils/store'
import { LOADED, NAMESPACE, RANK_TTL, STATE } from './init'

import type { CacheKey, Rank } from './types'

const RANK_CACHE_LIMIT = 20

/** 是否为当前格式的排行榜缓存键 (旧版 `|` 拼接键不再命中) */
function isRankCacheKey(key: string) {
  if (key[0] !== '[') return false
  try {
    return Array.isArray(JSON.parse(key))
  } catch {
    return false
  }
}

/** 丢弃过期与旧格式键, 只保留最近的若干份 */
function pruneRankCache(record: Record<string, Rank>) {
  const now = getTimestamp()
  const keys = Object.keys(record)
  const kept = new Set(
    keys
      .filter(key => {
        if (!isRankCacheKey(key)) return false
        const loaded = Number(record[key]?._loaded)
        return loaded > 0 && now - loaded >= 0 && now - loaded < RANK_TTL
      })
      .sort((a, b) => Number(record[b]._loaded) - Number(record[a]._loaded))
      .slice(0, RANK_CACHE_LIMIT)
  )
  keys.forEach(key => {
    if (!kept.has(key)) delete record[key]
  })
}

export default class State extends Store<typeof STATE> {
  state = observable(STATE)

  private _loaded = { ...LOADED }
  private loading = new Map<CacheKey, ReturnType<State['readStorage']>>()

  init = async (key: CacheKey, async?: boolean) => {
    if (!key) return false
    const pending = this.loading.get(key)
    if (pending) return pending
    if (this._loaded[key]) return true

    if (!async) {
      const task = this.readStorage([key], NAMESPACE).finally(() => this.loading.delete(key))
      this.loading.set(key, task)
      this._loaded[key] = true
      return task
    }

    postTask(() => {
      if (!this._loaded[key]) this.init(key)
    }, 0)

    return this._loaded[key]
  }

  save = (key: CacheKey) => {
    if (key === 'rank' || key === 'rankWithoutPagination') pruneRankCache(this.state[key])
    return this.setStorage(key, undefined, NAMESPACE)
  }
}
