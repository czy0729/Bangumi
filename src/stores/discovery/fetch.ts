/*
 * @Author: czy0729
 * @Date: 2023-04-23 15:47:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-14 17:05:04
 */
import { cheerio, feedback, getTimestamp } from '@utils'
import { getBucketId } from '@utils/bucket'
import { fetchHTML, xhrCustom } from '@utils/fetch'
import { get, gets } from '@utils/kv'
import { axios } from '@utils/thirdParty'
import {
  API_MK_STATUS_ONLINE,
  HOST,
  HTML_BLOG_LIST,
  HTML_CATALOG,
  HTML_CATALOG_DETAIL,
  HTML_CHANNEL,
  HTML_DOLLARS,
  HTML_TAGS,
  HTML_WIKI,
  NEWS
} from '@constants'
import {
  cheerioBlog,
  cheerioCatalog,
  cheerioCatalogDetail,
  cheerioChannel,
  cheerioDollars,
  cheerioTags,
  cheerioWiki
} from './common'
import Computed from './computed'
import { DEFAULT_TYPE, INIT_CATALOG_ITEM } from './init'
import { filterOnlinePoints, getDollarsKey } from './utils'

import type { CheerioNode } from '@utils/thirdParty/html/types'
import type { Id, SubjectType } from '@types'
import type { CatalogDetailFromOSS, CatalogType, DollarsItem, FetchBlogArgs, OnlinePoint } from './types'
import type { ResultData } from '@utils/kv/type'

export default class Fetch extends Computed {
  private _onlineHistoryPromise: Promise<OnlinePoint[]> | null = null
  private _onlineHistoryAt = 0

  fetchGCTimeline = async (page: number = 1) => {
    const TARGET = NEWS[0]
    const STATE_KEY = 'gcTimeline'
    const ITEM_KEY = page

    try {
      const { _response } = await xhrCustom({
        url: `${TARGET.title}/gapi/v1/originals?page[limit]=12&page[offset]=${
          (page - 1) * 12
          // eslint-disable-next-line max-len
        }&sort=-published-at&include=category,user&filter[is-news]=1&filter[list-all]=0&fields[articles]=title,desc,is-published,thumb,app-cover,cover,comments-count,likes-count,bookmarks-count,is-verified,published-at,option-is-official,option-is-focus-showcase,duration,category,user`,
        headers: {
          referer: TARGET.value,
          'content-type': 'application/vnd.api+json'
        }
      })

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: JSON.parse(_response).data.map(({ id, attributes }) => ({
              aid: id,
              url: `${TARGET.title}/articles/${id}`,
              origin: TARGET.label,
              cover: {
                url: `${TARGET.title.replace('www', 'image')}/${
                  attributes.thumb
                }?x-oss-process=image/resize,limit_1,m_lfit,w_1600/quality,q_90`,
                headers: {
                  Referer: `${TARGET.title}/`
                }
              },
              title: attributes.title,
              subtitle: attributes['published-at'].slice(0, 16).replace('T', ' ')
            })),
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchGCTimeline', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  fetchYMTimeline = async (page: number = 1) => {
    const TARGET = NEWS[1]
    const STATE_KEY = 'ymTimeline'
    const ITEM_KEY = page

    try {
      const { _response } = await xhrCustom({
        url: `${TARGET.title}/news/page/${page}`,
        headers: {
          referer: `${TARGET.title}/`
        }
      })

      const $ = cheerio(_response)

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: $('.multi-postlist .post-archive')
              .map((_index: number, element: CheerioNode) => {
                const $li = cheerio(element)
                const $a = $li.find('.post-meta-box a')
                const url = $a.attr('href')

                return {
                  aid: url.split('article')?.[1],
                  url,
                  author: '',
                  origin: TARGET.label,
                  cover: {
                    url: $li.find('.fengmian').attr('lay-src'),
                    headers: {
                      Referer: `${TARGET.title}/`
                    }
                  },
                  title: $a.find('h3').text().trim(),
                  intro: '',
                  subtitle: $a.find('.multi-left').text().trim()
                }
              })
              .get(),
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchYMTimeline', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  fetchGSTimeline = async (page: number = 1) => {
    const TARGET = NEWS[2]
    const STATE_KEY = 'gsTimeline'
    const ITEM_KEY = page

    try {
      const { _response } = await xhrCustom({
        url: `${TARGET.title.replace(
          'acg',
          'db2'
        )}/LabelJsonpAjax.aspx?jsondata=${`{"type":"putspecialbody","isCache":true,"cacheTime":60,"specialId":"2319","isSpecialId":"true","page":${page}}`}`,
        headers: {
          referer: `${TARGET.title}/`
        }
      })

      const $ = cheerio(String(JSON.parse(_response.slice(1, _response.length - 2)).body || ''))

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: $('.ptxt')
              .map((_index: number, element: CheerioNode) => {
                const $li = cheerio(element)
                const $a = $li.find('.tit a')
                const url = $a.attr('href')

                return {
                  aid: url.split('news')?.[1],
                  url,
                  author: '',
                  origin: TARGET.label,
                  cover: {
                    url: $li.find('.img img').attr('src'),
                    headers: {
                      Referer: `${TARGET.title}/`
                    }
                  },
                  title: $a.text().trim(),
                  intro: '',
                  subtitle: $li.find('.tem .time').text().trim()
                }
              })
              .get(),
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchGSTimeline', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** 标签 */
  fetchTags = async (
    args: {
      type?: SubjectType
      filter?: string
    },
    refresh: boolean = false
  ) => {
    const { type = DEFAULT_TYPE, filter } = args || {}
    const { list, pagination } = this.tags(type, filter)
    const page = refresh ? 1 : pagination.page + 1

    const html = await fetchHTML({
      url: HTML_TAGS(type, page, filter)
    })
    const data = cheerioTags(html)

    const key = 'tags'
    const tags = {
      list: refresh ? data.list : [...list, ...data.list],
      pagination: {
        page,
        pageTotal: data.list.length >= 100 ? 100 : page
      },
      _loaded: getTimestamp()
    }

    this.setState({
      [key]: {
        [`${type}|${filter}`]: tags
      }
    })

    return tags
  }

  /** 目录 */
  fetchCatalog = async (type: CatalogType = '', page: number = 1) => {
    const STATE_KEY = 'catalog'
    const ITEM_KEY = `${type}|${page}` as const

    try {
      const html = await fetchHTML({
        url: HTML_CATALOG(type, page)
      })

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: cheerioCatalog(html),
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchCatalog', error)
    }

    return this.getState(STATE_KEY, ITEM_KEY, INIT_CATALOG_ITEM)
  }

  /** 目录详情 */
  fetchCatalogDetail = async (id: Id) => {
    const STATE_KEY = 'catalogDetail'
    const ITEM_KEY = id

    try {
      const html = await fetchHTML({
        url: HTML_CATALOG_DETAIL(id)
      })

      const last = getBucketId(id, 2)
      const FINAL_STATE_KEY = `catalogDetail${last}` as const
      this.setState({
        [FINAL_STATE_KEY]: {
          [ITEM_KEY]: {
            ...cheerioCatalogDetail(html),
            _loaded: getTimestamp()
          }
        }
      })
      this.save(FINAL_STATE_KEY)
    } catch (error) {
      this.error('fetchCatalogDetail', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** 下载目录预数据 */
  fetchCatalogDetailFromOSS = async (id: Id) => {
    const STATE_KEY = 'catalogDetailFromOSS'
    const ITEM_KEY = id

    try {
      const data = await get<ResultData<CatalogDetailFromOSS>>(`catalog_${id}`)
      if (!data) return false

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            ...data,
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)

      return true
    } catch (error) {
      this.error('fetchCatalogDetailFromOSS', error)
    }

    return false
  }

  /** 批量下载目录预数据 */
  fetchCatalogDetailFromOSSBatch = async (ids: Id[]) => {
    const STATE_KEY = 'catalogDetailFromOSS'
    const ITEM_KEYS = ids.map(id => `catalog_${id}` as const)

    try {
      const data = await gets<ResultData<CatalogDetailFromOSS>>(ITEM_KEYS)
      if (!data) return

      const update: Record<Id, CatalogDetailFromOSS> = {}
      ids.forEach(id => {
        const item = data[`catalog_${id}` as const]
        if (item) {
          update[id] = {
            ...item,
            _loaded: getTimestamp()
          }
        }
      })
      if (Object.keys(update).length) {
        this.setState({
          [STATE_KEY]: update
        })
        this.save(STATE_KEY)
      }
    } catch (error) {
      this.error('fetchCatalogDetailFromOSSBatch', error)
    }
  }

  /** 全站日志 */
  fetchBlog = async (args: FetchBlogArgs) => {
    const { type = '', page = 1 } = args || {}

    const STATE_KEY = 'blog'
    const ITEM_ARGS = [type, page] as const
    const ITEM_KEY = ITEM_ARGS.join('|')

    try {
      const html = await fetchHTML({
        url: HTML_BLOG_LIST(type, page)
      })

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: cheerioBlog(html),
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchBlog', error)
    }

    return this[STATE_KEY](...ITEM_ARGS)
  }

  /** 频道聚合 */
  fetchChannel = async (type: SubjectType = 'anime') => {
    const STATE_KEY = 'channel'
    const ITEM_KEY = type

    try {
      const html = await fetchHTML({
        url: HTML_CHANNEL(type)
      })

      const data = cheerioChannel(html)

      // 解析不出任何内容 (主站异常页等), 不写入, 保留上一次结果
      if (!data.rank.length && !data.discuss.length && !data.blog.length && !data.tags.length) {
        return this.getState(STATE_KEY, ITEM_KEY)
      }

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            ...data,
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchChannel', error)
    }

    return this.getState(STATE_KEY, ITEM_KEY)
  }

  /** 在线人数 */
  fetchOnline = async () => {
    const html = await fetchHTML({
      url: HOST
    })

    const match = html.match(/<small class="grey rr">online: (\d+)<\/small>/)
    if (match && match[1]) {
      const key = 'online'
      this.setState({
        [key]: parseInt(match[1])
      })
      this.save(key)
    }

    return this.online
  }

  /** 24 小时在线人数历史 */
  fetchOnlineHistory = () => {
    if (this._onlineHistoryPromise) return this._onlineHistoryPromise
    if (this._onlineHistoryAt && Date.now() - this._onlineHistoryAt < 60 * 1000) {
      return Promise.resolve(this.state.onlineHistory || [])
    }

    this._onlineHistoryPromise = this.requestOnlineHistory().finally(() => {
      this._onlineHistoryPromise = null
    })
    return this._onlineHistoryPromise
  }

  private requestOnlineHistory = async (): Promise<OnlinePoint[]> => {
    try {
      const response = await axios<unknown>({
        method: 'get',
        url: API_MK_STATUS_ONLINE
      })
      const list: OnlinePoint[] = []
      if (Array.isArray(response?.data)) {
        response.data.forEach((item: unknown) => {
          if (!item || typeof item !== 'object') return

          const { ts, count } = item as Partial<OnlinePoint>
          if (
            typeof ts === 'number' &&
            Number.isFinite(ts) &&
            typeof count === 'number' &&
            Number.isFinite(count)
          ) {
            list.push({ ts, count })
          }
        })
      }

      if (list.length) {
        list.sort((a, b) => a.ts - b.ts)
        const cleaned = filterOnlinePoints(list)
        const key = 'onlineHistory'
        this.setState({
          [key]: cleaned
        })
        this._onlineHistoryAt = Date.now()
        return cleaned
      }

      return list
    } catch (error) {
      this.error('fetchOnlineHistory', error)
      return []
    }
  }

  /** 维基人 */
  fetchWiki = async () => {
    const html = await fetchHTML({
      url: HTML_WIKI()
    })

    const data = cheerioWiki(html)
    const key = 'wiki'
    this.setState({
      [key]: {
        ...data,
        lastCounts: this[key].counts
      }
    })
    this.save(key)

    return this[key]
  }

  /** DOLLARS */
  fetchDollars = async () => {
    const STATE_KEY = 'dollars'

    try {
      const html = await fetchHTML({
        url: HTML_DOLLARS()
      })

      this.setState({
        [STATE_KEY]: {
          ...cheerioDollars(html),
          _loaded: getTimestamp()
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchDollars', error)
    }

    return this[STATE_KEY]
  }

  /** 轮询更新 DOLLARS */
  updateDollars = async () => {
    const sinceId = String(this.dollars.list?.[0]?.id || 0).slice(0, 10)
    const html = await fetchHTML({
      url: `${HTML_DOLLARS()}?since_id=${sinceId}&_=${getTimestamp()}`
    })

    if (html !== 'null') {
      try {
        const items = JSON.parse(html) as DollarsItem[]
        const key = 'dollars'
        // 服务端会重复返回边界上已有的项, 合并前剔除, 否则每次轮询都会在顶部多出一份
        const exists = new Set(this.state.dollars.list.map(getDollarsKey))
        const next = items.reverse().filter(item => !exists.has(getDollarsKey(item)))
        this.setState({
          [key]: {
            ...this.state.dollars,
            list: [...next, ...this.state.dollars.list].slice(0, 80),
            _loaded: getTimestamp()
          }
        })
        this.save(key)
        feedback(true)
        return true
      } catch {}
    }

    return false
  }
}
