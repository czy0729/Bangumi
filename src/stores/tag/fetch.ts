/*
 * @Author: czy0729
 * @Date: 2023-04-25 16:06:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-03 23:25:32
 */
import { createItemKey, getTimestamp } from '@utils'
import { fetchHTML } from '@utils/fetch'
import { createCooldown } from '@utils/throttle/cooldown'
import { HTML_BROWSER, HTML_RANK_V2, HTML_TAG } from '@constants'
import { cheerioRank, cheerioTags, isRankComplete } from './common'
import Computed from './computed'
import { DEFAULT_TYPE, RANK_TTL } from './init'

import type { FetchBrowserArgs, FetchRankArgs, FetchTagArgs, Rank } from './types'

export default class Fetch extends Computed {
  private rankCooldown = createCooldown('tag.rank', { ttl: RANK_TTL, persist: true })
  private rankRequests = new Map<string, Promise<Rank>>()
  private rankRefreshes = new Map<string, Promise<Rank>>()

  /** 标签条目 */
  fetchTag = async (args: FetchTagArgs, refresh?: boolean) => {
    const { text = '', type = DEFAULT_TYPE, order, airtime = '', meta } = args || {}
    const q = text.replace(/ /g, '+')

    const STATE_KEY = 'tag'
    const ITEM_ARGS = [q, type, airtime, order, meta] as const
    const ITEM_KEY = createItemKey(ITEM_ARGS)
    const LIMIT = 24

    try {
      const { list, pagination } = this[STATE_KEY](...ITEM_ARGS)
      const page = refresh ? 1 : pagination.page + 1
      const html = await fetchHTML({
        url: HTML_TAG(q, type, order, page, airtime, meta)
      })

      const next = cheerioTags(html)
      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: refresh ? next.list : [...list, ...next.list],
            meta: next.meta,
            pagination: {
              page,
              pageTotal: next.list.length >= LIMIT ? next.pageTotal || 100 : page
            },
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchTag', error)
    }

    return this[STATE_KEY](...ITEM_ARGS)
  }

  /** 两种加载方式共用单页缓存 */
  fetchRank = async (args: FetchRankArgs) => {
    return (await this.fetchRankPage(args, false)) || this.rank(args)
  }

  private fetchRankPage = async (args: FetchRankArgs, force: boolean) => {
    const key = this.rankKey(args)
    await this.init('rank')
    const pending = this.rankRequests.get(key)
    if (pending) return pending
    const cached = this.state.rank[key]
    if (!force && cached?._loaded) {
      const cooling = await this.rankCooldown.cooling(key)
      if (key !== this.rankKey(args)) return null
      const active = this.rankRequests.get(key)
      if (active) return active
      const age = getTimestamp() - Number(cached._loaded)
      if (cooling && age >= 0 && age < RANK_TTL) return this.state.rank[key]
    }
    if (key !== this.rankKey(args)) return null
    const task = this.requestRank(args, key).finally(() => this.rankRequests.delete(key))
    this.rankRequests.set(key, task)
    return task
  }

  private requestRank = async (args: FetchRankArgs, key: string) => {
    try {
      const html = await fetchHTML({ url: HTML_RANK_V2(args) })
      const list = cheerioRank(html)
      if (!list.length) {
        const empty = /<ul\b[^>]*\bid=["']browserItemList["'][^>]*>\s*<\/ul>/i.test(html)
        if (!empty || !/id=["']columnSubjectBrowserB["']/.test(html)) {
          throw new Error('排行榜列表解析失败')
        }
      } else if (!isRankComplete(html, list)) {
        throw new Error('排行榜列表解析失败')
      }
      if (key !== this.rankKey(args)) return null
      const loaded = getTimestamp()
      this.setState({
        rank: { [key]: { list, pagination: { page: 1, pageTotal: 1 }, _loaded: loaded } }
      })
      this.save('rank')
      await this.rankCooldown.mark(key, loaded)
      return this.state.rank[key]
    } catch (error) {
      this.error('fetchRank', error)
      return null
    }
  }

  /** 到底加载以第一页为起点，手动刷新绕过单页缓存 */
  fetchRankWithoutPagination = async (
    args: FetchRankArgs,
    refresh: boolean = false,
    force: boolean = false
  ) => {
    const key = this.rankKey(args, 1)
    await this.init('rankWithoutPagination')
    if (key !== this.rankKey(args, 1)) return this.rankWithoutPagination(args)
    const pending = this.rankRefreshes.get(key)
    if (pending) return pending
    const current = this.state.rankWithoutPagination[key]
    const page = refresh ? 1 : (current?.pagination.page || 0) + 1
    const task = this.fetchRankPage({ ...args, page }, force).then(data => {
      if (!data || key !== this.rankKey(args, 1)) return this.rankWithoutPagination(args)
      // 刷新已替换列表时，旧的加载更多结果不再追加。
      if (
        page > 1 &&
        (this.rankRefreshes.has(key) || this.state.rankWithoutPagination[key] !== current)
      ) {
        return this.rankWithoutPagination(args)
      }
      this.setState({
        rankWithoutPagination: {
          [key]: {
            list: page === 1 ? data.list : [...current.list, ...data.list],
            pagination: { page, pageTotal: data.list.length >= 24 ? 100 : page },
            _loaded: data._loaded
          }
        }
      })
      this.save('rankWithoutPagination')
      return this.state.rankWithoutPagination[key]
    })
    if (page !== 1) return task
    const first = task.finally(() => this.rankRefreshes.delete(key))
    this.rankRefreshes.set(key, first)
    return first
  }

  /** 索引 */
  fetchBrowser = async (args: FetchBrowserArgs, refresh?: boolean) => {
    const { type = DEFAULT_TYPE, airtime, sort } = args || {}

    const STATE_KEY = 'browser'
    const ITEM_ARGS = [type, airtime, sort] as const
    const ITEM_KEY = createItemKey(ITEM_ARGS)
    const LIMIT = 24

    try {
      const { list, pagination } = this[STATE_KEY](...ITEM_ARGS)
      const page = refresh ? 1 : pagination.page + 1
      const html = await fetchHTML({
        url: HTML_BROWSER(type, airtime, page, sort)
      })

      const next = cheerioRank(html)
      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: refresh ? next : [...list, ...next],
            pagination: {
              page,
              pageTotal: next.length >= LIMIT ? 100 : page
            },
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchBrowser', error)
    }

    return this[STATE_KEY](...ITEM_ARGS)
  }
}
