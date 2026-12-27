/*
 * @Author: czy0729
 * @Date: 2023-04-16 13:33:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 07:02:44
 */
import { getTimestamp, HTMLTrim, omit, queue } from '@utils'
import { getBucketId } from '@utils/bucket'
import { fetchHTML, xhrCustom } from '@utils/fetch'
import { request } from '@utils/fetch.v0'
import { get, gets } from '@utils/kv'
import {
  API_HOST,
  API_SUBJECT,
  API_SUBJECT_EP,
  CDN_MONO,
  CDN_SUBJECT,
  D1,
  HTML_EP,
  HTML_MONO,
  HTML_MONO_VOICES,
  HTML_MONO_WORKS,
  HTML_SUBJECT,
  HTML_SUBJECT_CATALOGS,
  HTML_SUBJECT_COMMENTS,
  HTML_SUBJECT_RATING,
  HTML_SUBJECT_STATS,
  HTML_SUBJECT_WIKI_COVER,
  HTML_SUBJECT_WIKI_EDIT
} from '@constants'
import timelineStore from '../timeline'
import {
  cheerioMAL,
  cheerioMono,
  cheerioMonoComments,
  cheerioMonoVoices,
  cheerioMonoWorks,
  cheerioRating,
  cheerioSubjectCatalogs,
  cheerioSubjectComments,
  cheerioSubjectEpsFromHTML,
  cheerioSubjectFromHTML,
  cheerioVIB,
  cheerioWikiCovers,
  cheerioWikiEdits
} from './common'
import Computed from './computed'
import {
  DEFAULT_RATING_STATUS,
  INIT_MONO,
  INIT_SUBJECT_FROM_CDN_ITEM,
  INIT_SUBJECT_V2
} from './init'
import { isRankFresh, isSnapshotFresh, mapV0Episodes, RANK_KV_LIMIT, uniqById } from './utils'

import type { ResultData } from '@utils/kv/type'
import type {
  EpId,
  MonoId,
  RatingStatus,
  ResponseV0Episodes,
  SubjectId,
  V0Episodes,
  V0Subject
} from '@types'
import type { STATE } from './init'
import type {
  ApiSubjectResponse,
  Ep,
  FetchMonoVoicesArgs,
  FetchMonoWorksArgs,
  FetchRatingArgs,
  Mono,
  RankSnapshot,
  Subject,
  SubjectFormCDN,
  SubjectRank
} from './types'

function validEpisodes(eps: Pick<Ep, 'id' | 'sort'>[], subjectId: SubjectId) {
  if (!Array.isArray(eps)) return false
  const ids = new Set<string>()
  for (const ep of eps) {
    const id = String(ep?.id)
    if (
      !/^[1-9]\d*$/.test(id) ||
      ids.has(id) ||
      !Number.isFinite(ep.sort) ||
      ('subject_id' in ep && String(ep.subject_id) !== String(subjectId))
    ) {
      return false
    }
    ids.add(id)
  }
  return true
}

export default class Fetch extends Computed {
  /** 条目信息 */
  fetchSubject = async (
    subjectId: SubjectId,
    responseGroup: 'small' | 'medium' | 'large' = 'large'
  ): Promise<ApiSubjectResponse> => {
    const last = getBucketId(subjectId)
    const STATE_KEY = `subject${last}` as const
    const ITEM_KEY = subjectId

    const response = (await this.fetch({
      url: API_SUBJECT(subjectId),
      data: {
        responseGroup
      },
      info: '条目信息'
    })) as ApiSubjectResponse & { error?: string }

    if (
      !response?.id ||
      String(response.id) !== String(subjectId) ||
      response.error ||
      Number(response.code) >= 400 ||
      !(response.name || response.name_cn)
    ) {
      return { ...response, _loaded: false }
    }

    await this.init(STATE_KEY)
    const previous = this.subject(subjectId)
    let data: Subject
    if (responseGroup === 'large') {
      // 非章节类条目可能不返回 eps。
      const eps = response.eps
      const noDirectory =
        !response.v0 &&
        ['1', '3', '4'].includes(String(response.type)) &&
        !eps &&
        !previous.eps?.length
      const unconfirmedEmpty =
        !eps?.length && previous.eps?.length && Number(response.eps_count) > 0
      if (unconfirmedEmpty || (!noDirectory && !validEpisodes(eps, subjectId))) {
        return { ...response, eps: previous.eps, _loaded: false }
      }

      data = {
        ...previous,
        ...response,

        // 章节数据可能会很巨大, 减少储存用不上的数据
        eps: (eps || []).map(item => ({
          ...item,
          name: item.name_cn ? '' : item.name,
          desc: ''
        })),
        _responseGroup: 'large',
        _loaded: getTimestamp()
      }
    } else {
      data = {
        ...previous,
        ...omit(response, ['eps']),
        _responseGroup: responseGroup,
        _loaded: getTimestamp()
      }
      if (data.eps && typeof data.eps !== 'object') data.eps = []
    }

    if (!this.isEqual(data, this.subject(subjectId))) {
      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: data
        }
      })
      this.save(STATE_KEY)
    }

    return response
  }

  /** 网页获取条目信息 */
  fetchSubjectFromHTML = async (subjectId: SubjectId, autoPrevent: boolean = true) => {
    // 桶可能尚未读回, 先同步 init, 避免读回竞态覆盖本次写入
    await this.init(`subjectFormHTML${getBucketId(subjectId)}`)

    const STATE_KEY = 'subjectFormHTML'
    const ITEM_KEY = subjectId

    try {
      const html = await fetchHTML({
        url: HTML_SUBJECT(subjectId),
        autoPrevent
      })

      const STATE_KEY_FINAL = `subjectFormHTML${getBucketId(subjectId)}` as const
      this.setState({
        [STATE_KEY_FINAL]: {
          [ITEM_KEY]: {
            ...cheerioSubjectFromHTML(html),
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY_FINAL)

      const epStatus = cheerioSubjectEpsFromHTML(html)
      if (epStatus) {
        const STATE_KEY_EP = 'epStatus'
        this.setState({
          [STATE_KEY_EP]: epStatus
        })
        this.save(STATE_KEY_EP)
      }
    } catch (error) {
      this.error('fetchSubjectFromHTML', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** 新接口获取条目信息 */
  fetchSubjectV2 = async (subjectId: SubjectId) => {
    try {
      await this.initSubjectV2([subjectId])
      const data = await request<V0Subject>(
        `${API_HOST}/v0/subjects/${subjectId}?responseGroup=small`
      )

      const key = `subjectV2${getBucketId(subjectId)}` as `subjectV2${number}`
      const now = getTimestamp()
      if (!data?.id) {
        // 已有快照 (id 非空) 时保留, 避免一次失败清空; 没有缓存才记 _loaded, 维持原口径
        if (!this.subjectV2(subjectId).id) {
          this.setState({
            [key]: {
              [subjectId]: {
                ...INIT_SUBJECT_V2,
                _loaded: now
              }
            }
          })
          this.save(key)
        }
        return false
      }

      this.setState({
        [key]: {
          [subjectId]: {
            id: data.id || '',
            date: data.date || '',
            image: data.images?.medium || '',
            jp: data.name || '',
            cn: data.name_cn || '',
            tags: data.tags || [],
            rank: data?.rating?.rank || '',
            rating: {
              total: data?.rating?.total || '',
              score: data?.rating?.score || '',
              count: data?.rating?.count || {}
            },
            collection: data?.collection || {},
            eps: data.eps || '',
            vol: data.volumes || '',
            locked: data.locked || false,
            nsfw: data.nsfw || false,
            type: data.type || '',
            _loaded: now
          }
        }
      })
      this.save(key)
    } catch (error) {
      return false
    }

    return true
  }

  /** 装载云端条目缓存数据 */
  fetchSubjectFromOSS = async (subjectId: SubjectId) => {
    // 桶可能尚未读回, 先同步 init 再判新鲜度, 避免守卫失效导致 OSS 旧数据回写
    await this.init(`subject${getBucketId(subjectId)}`)

    const now = getTimestamp()
    const subject = this.subject(subjectId)

    // 条目数据存在且比较新鲜, 不再请求, 应直接使用条目数据
    if (subject._loaded && now - Number(subject._loaded) <= D1) return true

    try {
      const data = await get<ResultData<Subject>>(`subject_${subjectId}`)
      if (!data) return false

      const { ts, ...oss } = data
      if (typeof oss === 'object' && !Array.isArray(oss)) {
        const STATE_KEY = 'subjectFromOSS'
        const ITEM_KEY = subjectId

        // 桶可能尚未读回, 先同步读回再写入, 避免异步读回覆盖本次写入
        await this.init(STATE_KEY)

        this.setState({
          [STATE_KEY]: {
            [ITEM_KEY]: {
              name: oss.name,
              name_cn: oss.name_cn,
              images: oss.images,
              air_date: oss.air_date,
              rating: oss.rating,
              rank: oss.rank,
              type: oss.type,
              titleLabel: oss.titleLabel,
              _loaded: ts
            }
          }
        })
        this.save(STATE_KEY)

        // 云端快照缺名称时视为未命中, 交还给 v2 / subject 请求补全, 否则本地组装不出条目快照
        if (!oss.name && !subject.name) return false

        return true
      }
    } catch (error) {
      this.error('fetchSubjectFromOSS', error)
    }

    return false
  }

  /** @deprecated CDN 获取条目信息 */
  fetchSubjectFormCDN = async (subjectId: SubjectId) => {
    try {
      const { _response } = await xhrCustom({
        url: CDN_SUBJECT(subjectId)
      })

      const data = {
        ...INIT_SUBJECT_FROM_CDN_ITEM,
        ...(JSON.parse(_response) as object)
      } as unknown as SubjectFormCDN
      const key = 'subjectFormCDN'
      this.setState({
        [key]: {
          [subjectId]: data
        }
      })
      return data
    } catch (error) {
      return INIT_SUBJECT_FROM_CDN_ITEM
    }
  }

  /** 自动判断尽快条目快照数据 */
  fetchSubjectSnapshot = async (subjectId: SubjectId) => {
    let result = false
    if (!result) {
      this.log('fetchSubjectSnapshot', 'oss', subjectId)
      result = await this.fetchSubjectFromOSS(subjectId)
    }

    if (!result) {
      this.log('fetchSubjectSnapshot', 'v2', subjectId)
      result = await this.fetchSubjectV2(subjectId)
    }

    if (!result) {
      this.log('fetchSubjectSnapshot', 'subject', subjectId)
      const data = await this.fetchSubject(subjectId)
      result = !!(data._loaded && data.name)
    }

    return result
  }

  /** @deprecated 章节数据 */
  fetchSubjectEp = (subjectId: SubjectId) => {
    return this.fetch(
      {
        url: API_SUBJECT_EP(subjectId),
        info: '章节数据'
      },
      ['subjectEp', subjectId]
    )
  }

  /** 从新 API 获取集数大于 1000 的条目的章节信息 */
  fetchSubjectEpV2 = async (subjectId: SubjectId) => {
    const url = (offset: number) =>
      `${API_HOST}/v0/episodes?subject_id=${subjectId}&type=0&limit=100&offset=${offset}`

    try {
      const episodes: ResponseV0Episodes['data'] = []
      let total: number | undefined
      let offset = 1000
      while (true) {
        const body = await request<V0Episodes>(url(offset))
        if (!Array.isArray(body?.data) || 'error' in body || 'code' in body) return false
        if (total === undefined) {
          total = body.total
          if (!Number.isSafeInteger(total) || total <= 1000) return false
        }
        if (
          body.total !== total ||
          (body.offset !== undefined && body.offset !== offset) ||
          (body.limit !== undefined && body.limit !== 100) ||
          body.data.length !== Math.min(100, total - offset)
        ) {
          return false
        }
        episodes.push(...body.data)
        if (episodes.length === total - 1000) break
        offset += 100
      }

      if (!validEpisodes(episodes, subjectId)) return false
      const key = 'epV2'
      await this.init(key)
      this.setState({
        [key]: {
          [subjectId]: {
            list: mapV0Episodes(episodes),
            _loaded: getTimestamp()
          }
        }
      })
      this.save(key)
      return this.epV2(subjectId)
    } catch {
      return false
    }
  }

  /** 包含条目的目录 */
  fetchSubjectCatalogs = async (subjectId: SubjectId, refresh?: boolean) => {
    const STATE_KEY = 'subjectCatalogs'
    const ITEM_KEY = subjectId
    const LIMIT = 15

    try {
      const { list, pagination } = this[STATE_KEY](ITEM_KEY)
      const page = refresh ? 1 : pagination.page + 1
      const html = await fetchHTML({
        url: HTML_SUBJECT_CATALOGS(subjectId, page)
      })

      const next = cheerioSubjectCatalogs(html)
      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: refresh ? next.list : [...list, ...next.list],
            pagination: {
              page,
              pageTotal: next.list.length >= LIMIT ? 100 : page
            },
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchSubjectCatalogs', error)
    }

    return this[STATE_KEY](subjectId)
  }

  /** 网页获取留言 */
  fetchSubjectComments = async (
    args: {
      subjectId: SubjectId
      interest_type: '' | RatingStatus
      version: boolean
    },
    refresh: boolean = false,
    reverse: boolean = false
  ) => {
    const { subjectId, interest_type, version } = args || {}
    const { list, pagination, _reverse } = this.subjectComments(subjectId)

    /**
     * 倒序的实现逻辑: 默认第一次是顺序, 所以能拿到总页数
     * 倒序根据上次数据的总页数开始递减请求, 处理数据时再反转入库
     */
    let page: number
    let isReverse = reverse
    if (!isReverse && !refresh) isReverse = _reverse

    if (isReverse) {
      /** @issue 官网某些条目留言不知道为什么会多出一页空白 */
      page = refresh ? pagination.pageTotal - 1 : pagination.page - 1
    } else if (refresh) {
      page = 1
    } else {
      page = pagination.page + 1
    }

    const html = await fetchHTML({
      url: HTML_SUBJECT_COMMENTS(subjectId, page, interest_type, version)
    })
    const { likes, version: hasVersion, ...next } = cheerioSubjectComments(html)
    timelineStore.updateLikes(likes)

    if (isReverse) next.list.reverse()
    const last = getBucketId(subjectId)
    const key = `subjectComments${last}` as const
    const data = {
      [subjectId]: {
        list: refresh ? next.list : uniqById([...list, ...next.list]),
        pagination: next.pagination,
        version: hasVersion,
        _loaded: getTimestamp(),
        _reverse: isReverse
      }
    }
    this.setState({
      [key]: data
    })
    this.save(key)

    return data
  }

  /** 批量获取指定页留言, 页码升序合并入库 (防并发出队, 默认并发 3) */
  fetchSubjectCommentsBatch = async (
    args: {
      subjectId: SubjectId
      interest_type: '' | RatingStatus
      version: boolean
    },
    pages: number[],
    onProgress?: (done: number) => void
  ) => {
    const { subjectId, interest_type, version } = args || {}

    const STATE_KEY = `subjectComments${getBucketId(subjectId)}` as const
    const ITEM_KEY = subjectId

    const { list: existingList } = this.subjectComments(subjectId)
    if (!pages.length) return this.subjectComments(subjectId)

    let done = 0
    const results =
      (await queue(
        pages.map(page => async () => {
          try {
            const html = await fetchHTML({
              url: HTML_SUBJECT_COMMENTS(subjectId, page, interest_type, version)
            })
            const { likes, version: hasVersion, ...next } = cheerioSubjectComments(html)
            timelineStore.updateLikes(likes)

            return {
              page,
              list: next.list,
              pagination: next.pagination,
              version: hasVersion
            }
          } catch (error) {
            this.error('fetchSubjectCommentsBatch', error)
            return null
          } finally {
            done += 1
            onProgress?.(done)
          }
        }),
        3
      )) || []
    const success = results.filter(
      (item): item is Exclude<(typeof results)[number], null> => item !== null
    )
    success.sort((a, b) => a.page - b.page)
    if (!success.length) return this.subjectComments(subjectId)

    const last = success[success.length - 1]
    this.setState({
      [STATE_KEY]: {
        [ITEM_KEY]: {
          ...this.subjectComments(subjectId),
          list: uniqById([...existingList, ...success.flatMap(item => item.list)]),
          pagination: last.pagination,
          version: last.version,
          _loaded: getTimestamp()
        }
      }
    })
    this.save(STATE_KEY)

    return this.subjectComments(subjectId)
  }

  /** 章节内容 */
  fetchEpFormHTML = async (epId: EpId) => {
    // -------------------- 请求HTML --------------------
    const res = fetchHTML({
      url: `!${HTML_EP(epId)}`
    })
    const raw = await res
    const HTML = HTMLTrim(raw)

    // -------------------- 分析HTML --------------------
    const contentHTML = HTML.match(/<div class="epDesc">(.+?)<\/div>/)
    if (contentHTML) {
      this.setState({
        epFormHTML: {
          [epId]: contentHTML[0]
        }
      })
    }

    return res
  }

  /** 人物信息和吐槽箱 */
  fetchMono = async (monoId: MonoId) => {
    const STATE_KEY = 'mono'
    const STATE_KEY_2 = 'monoComments'
    const ITEM_KEY = monoId

    try {
      const html = await fetchHTML({
        url: HTML_MONO(monoId)
      })

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            ...cheerioMono(html, monoId),
            _loaded: getTimestamp()
          }
        },
        [STATE_KEY_2]: {
          [ITEM_KEY]: {
            list: cheerioMonoComments(html),
            pagination: {
              page: 1,
              pageTotal: 1
            },
            _loaded: getTimestamp()
          }
        }
      })
      this.save(STATE_KEY)
    } catch (error) {
      this.error('fetchMono', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** CDN获取人物信息 */
  fetchMonoFormCDN = async (monoId: MonoId) => {
    try {
      const { _response } = await xhrCustom({
        url: CDN_MONO(
          monoId.replace(/character\/|person\//g, ''),
          monoId.includes('character') ? 'data' : 'person'
        )
      })

      const data = {
        ...INIT_MONO,
        ...(JSON.parse(_response) as object)
      } as unknown as Mono
      const key = 'monoFormCDN'
      this.setState({
        [key]: {
          [monoId]: data
        }
      })
      return data
    } catch (error) {
      return INIT_MONO
    }
  }

  /** 人物作品最近一次请求的筛选, 用于丢弃切换筛选后迟到的响应 */
  private _monoWorksFilter: Record<string, string> = {}

  /** 人物作品 */
  fetchMonoWorks = async (args: FetchMonoWorksArgs, refresh?: boolean) => {
    const { monoId, position, order } = args || {}
    const FILTER_KEY = `${position || ''}|${order || ''}`
    this._monoWorksFilter[monoId] = FILTER_KEY

    const STATE_KEY = 'monoWorks'
    const ITEM_KEY = monoId
    const LIMIT = 24

    try {
      const { list, pagination } = this[STATE_KEY](ITEM_KEY)
      const page = refresh ? 1 : pagination.page + 1
      const html = await fetchHTML({
        url: HTML_MONO_WORKS(monoId, position, order, page)
      })

      const next = cheerioMonoWorks(html)

      // 请求期间已切换筛选, 迟到的响应不写入
      if (this._monoWorksFilter[monoId] !== FILTER_KEY) return this[STATE_KEY](ITEM_KEY)

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: refresh ? next.list : [...list, ...next.list],
            pagination: {
              page,
              pageTotal: next.list.length >= LIMIT ? 100 : page
            },
            filters: next.filters,
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchMonoWorks', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** 人物角色 */
  fetchMonoVoices = async (args: FetchMonoVoicesArgs) => {
    const { monoId, position = '' } = args || {}
    const STATE_KEY = 'monoVoices'
    const ITEM_KEY = monoId

    try {
      const html = await fetchHTML({
        url: HTML_MONO_VOICES(ITEM_KEY, position)
      })

      const next = cheerioMonoVoices(html)
      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: next.list,
            pagination: {
              page: 1,
              pageTotal: 1
            },
            filters: next.filters,
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchMonoVoices', error)
    }

    return this[STATE_KEY](ITEM_KEY)
  }

  /** 所有人评分 */
  fetchRating = async (args: FetchRatingArgs, refresh?: boolean) => {
    const { subjectId = 0, status = DEFAULT_RATING_STATUS, isFriend = false } = args || {}
    const STATE_KEY = 'rating'
    const ITEM_ARGS = [subjectId, status, isFriend] as const
    const ITEM_KEY = ITEM_ARGS.join('|')
    const LIMIT = 20

    try {
      const { list, pagination } = this[STATE_KEY](...ITEM_ARGS)
      const page = refresh ? 1 : pagination.page + 1

      const html = await fetchHTML({
        url: HTML_SUBJECT_RATING(subjectId, status, isFriend, page)
      })
      const next = cheerioRating(html)

      this.setState({
        [STATE_KEY]: {
          [ITEM_KEY]: {
            list: refresh ? next.list : [...list, ...next.list],
            pagination: {
              page,
              pageTotal: next.list.length === LIMIT ? 100 : page
            },
            counts: next.counts,
            _loaded: getTimestamp()
          }
        }
      })
    } catch (error) {
      this.error('fetchRating', error)
    }

    return this[STATE_KEY](...ITEM_ARGS)
  }

  /** wiki 修订历史 */
  fetchWiki = async (args: { subjectId: SubjectId }) => {
    const { subjectId } = args || {}
    const key = 'wiki'
    const htmlEdit = await fetchHTML({
      url: HTML_SUBJECT_WIKI_EDIT(subjectId)
    })
    const edits = cheerioWikiEdits(htmlEdit)

    const htmlCover = await fetchHTML({
      url: HTML_SUBJECT_WIKI_COVER(subjectId)
    })
    const covers = cheerioWikiCovers(htmlCover)

    this.setState({
      [key]: {
        [subjectId]: {
          edits,
          covers: covers.reverse(),
          _loaded: getTimestamp()
        }
      }
    })
    return this[key](subjectId)
  }

  /** 获取条目分数值: 优先批量读云端快照, 缺失或过期的回退请求 v0 */
  fetchRanks = async (subjectIds: SubjectId[]) => {
    const attempted: Record<string | number, true> = {}
    const updates: Record<string | number, SubjectRank> = {}
    const nsfwUpdates: Record<string | number, boolean> = {}
    const pending: SubjectId[] = []
    const now = getTimestamp()

    // 收藏列表可能含重复 id, 去重避免重复请求
    Array.from(new Set(subjectIds)).forEach(subjectId => {
      const rank = this.rank(subjectId)
      if (isRankFresh(rank, now)) return

      attempted[subjectId] = true
      pending.push(subjectId)

      // 完全没有旧分数时才用本地数据兜底, 不写 _loaded, 刷新失败后下次重试
      if (!rank.s && !rank.r) {
        const score = Number(this.ratingScore(subjectId)) || 0
        if (score) {
          updates[subjectId] = {
            r: Number(this.ratingRank(subjectId)) || undefined,
            s: score
          }
        }
      }

      if (this.subjectV2(subjectId)?.nsfw) {
        nsfwUpdates[subjectId] = true
      } else {
        // v0 兜底且拿到有效条目时, 按既有约定视为 NSFW; name 为空说明兜底请求本身失败
        const subject = this.subject(subjectId)
        if (subject?.v0 === true && !!subject.name) nsfwUpdates[subjectId] = true
      }
    })

    const total = pending.length

    if (total) {
      const missed: SubjectId[] = []
      const chunks: SubjectId[][] = []
      for (let index = 0; index < total; index += RANK_KV_LIMIT) {
        chunks.push(pending.slice(index, index + RANK_KV_LIMIT))
      }

      await queue(
        chunks.map(chunk => async () => {
          let data: Record<string, RankSnapshot | null> | null = null
          try {
            data = await gets<RankSnapshot>(
              chunk.map(subjectId => `subject_${subjectId}`),
              ['rating', 'rank', 'ts', 'nsfw']
            )
          } catch {
            // 读取失败时整批回退 v0
          }

          chunk.forEach(subjectId => {
            const item = data?.[`subject_${subjectId}`]
            const score = Number(item?.rating?.score) || 0
            if (!score) {
              missed.push(subjectId)
              return
            }

            if (item?.nsfw) nsfwUpdates[subjectId] = true

            const ts = Number(item?.ts) || 0
            // 缺少时间或明确过旧都回退 v0, 避免把年龄未知的数据当新鲜
            if (!isSnapshotFresh(ts, now)) {
              missed.push(subjectId)
              return
            }

            updates[subjectId] = {
              r: Number(item?.rating?.rank) || Number(item?.rank) || undefined,
              s: score,
              _loaded: ts
            }
          })
        }),
        3
      )

      if (missed.length) {
        await queue(
          missed.map(subjectId => async () => {
            try {
              const data = await request<V0Subject>(
                `${API_HOST}/v0/subjects/${subjectId}?responseGroup=small`
              )
              if (data?.rating) {
                updates[subjectId] = {
                  r: data.rating.rank || undefined,
                  s: data.rating.score || undefined,
                  _loaded: now
                }
              }
              if (data?.nsfw) nsfwUpdates[subjectId] = true
            } catch {}

            return true
          }),
          2
        )
      }
    }

    // 请求结束后再基于最新 state 合并, 避免并发调用用同一份旧快照互相覆盖
    const state: Record<string | number, SubjectRank | undefined> = { ...this.state.rank }
    const nsfw: Record<string | number, boolean | undefined> = { ...this.state.nsfw }
    Object.entries(updates).forEach(([key, value]) => {
      // 兜底值(无 _loaded)不覆盖已有的旧分数
      if (!value._loaded && state[key]?._loaded) return

      state[key] = value
    })

    // 丢弃过期项, 避免映射与本地存储无限增长
    Object.keys(state).forEach(key => {
      const item = state[key]
      if (isRankFresh(item, now)) return

      // 本次发起过请求但没拿到有效结果: 保留旧值, 下次再试
      if (attempted[key] && (!updates[key] || !updates[key]._loaded)) return

      delete state[key]
    })

    Object.entries(nsfwUpdates).forEach(([key, value]) => {
      nsfw[key] = value
    })

    // nsfw 无时间戳, 与保留下来的 rank 条目对齐; 本次尝试过的条目保留, 下次重试
    Object.keys(nsfw).forEach(key => {
      if (!state[key] && !attempted[key]) delete nsfw[key]
    })

    const key = 'rank'
    const key2 = 'nsfw'

    // setState 对 observable 对象只合并子键, 过期项需在 observable 上直接删除
    const currentRank = this.state[key] as Record<string | number, SubjectRank | undefined>
    Object.keys(currentRank).forEach(itemKey => {
      if (!state[itemKey]) delete currentRank[itemKey]
    })
    const currentNsfw = this.state[key2] as Record<string | number, boolean | undefined>
    Object.keys(currentNsfw).forEach(itemKey => {
      if (!nsfw[itemKey]) delete currentNsfw[itemKey]
    })

    this.setState({
      [key]: state,
      [key2]: nsfw
    })
    this.save(key)
    this.save(key2)

    return true
  }

  updateVIB = (subjectId: SubjectId, data: Partial<(typeof STATE.vib)[0]>) => {
    const key = 'vib'
    this.setState({
      [key]: {
        [subjectId]: {
          ...this.vib(subjectId),
          ...data
        }
      }
    })
    this.save(key)
  }

  /** VIB 等评分数据 */
  fetchVIB = async (subjectId: SubjectId) => {
    try {
      const html = await fetchHTML({
        url: HTML_SUBJECT_STATS(subjectId)
      })

      this.updateVIB(subjectId, {
        ...cheerioVIB(html),
        _loaded: getTimestamp()
      })

      return true
    } catch (error) {
      this.error('fetchVIB', error)
    }

    return false
  }

  /** https://greasyfork.org/zh-CN/scripts/31829-bangumi-anime-score-compare/code */
  fetchMAL = async (subjectId: SubjectId, keyword: string) => {
    try {
      const { _response } = await xhrCustom({
        url: `https://myanimelist.net/search/prefix.json?type=anime&keyword=${encodeURIComponent(
          keyword
        )}&v=1`
      })

      // #682
      let startDate: Date | null = null
      const { items } = (
        JSON.parse(_response) as {
          categories: {
            items: {
              url?: string
              payload: { aired: string }
            }[]
          }[]
        }
      ).categories[0]
      let pageUrl = ''
      const date = this.date(subjectId)

      // #691
      if (date) {
        startDate = new Date(date)
        for (let i = 0; i < items.length; i += 1) {
          const item = items[i]
          let aired: Date | null = null
          if (item.payload.aired.match('to')) {
            aired = parseDate(item.payload.aired.split('to')[0])
          } else {
            aired = parseDate(item.payload.aired)
          }

          // 选择第一个匹配日期的
          if (
            startDate.getFullYear() === aired.getFullYear() &&
            startDate.getMonth() === aired.getMonth()
          ) {
            pageUrl = item.url
            break
          }
        }
      } else if (items?.[0]) {
        pageUrl = items[0].url
      }
      if (!pageUrl) return false

      // #718
      const content = await fetchHTML({
        url: `!${pageUrl}`
      })
      const data = cheerioMAL(content)

      if (data.mal) {
        this.updateVIB(subjectId, {
          ...data,
          _loaded: getTimestamp()
        })
        return true
      }
    } catch {}

    return false
  }

  /** https://greasyfork.org/zh-CN/scripts/31829-bangumi-anime-score-compare/code */
  fetchAniDB = async (subjectId: SubjectId, keyword: string) => {
    try {
      let query = (keyword || '').trim()
      if (!query) return false

      // #748
      // 标点符号不一致
      // 戦闘員、派遣します！ -> 戦闘員, 派遣します!
      query = query
        .replace(/、|！/, ' ')
        .replace(/\s{2,}/, ' ')
        .trim()

      const { _response } = await xhrCustom({
        url: `https://anidb.net/perl-bin/animedb.pl?show=json&action=search&type=anime&query=${encodeURIComponent(
          query
        )}`,
        headers: {
          referrer: 'https://anidb.net/',
          'content-type': 'application/json',
          'accept-language': 'en-US,en;q=0.9',
          'x-lcontrol': 'x-no-cache'
        }
      })

      // #765
      // [{"desc": "TV Series, 28 eps, 9.16 (414)", "hit": "葬送のフリーレン", "id": 17617, "link": "https://anidb.net/a17617", "name": "Sousou no Frieren"}]
      const info = JSON.parse(_response) as {
        desc?: string
        hit?: string
        id?: number
        link?: string
        name?: string
      }[]
      if (info?.[0]?.desc) {
        const arr = info[0].desc.split(',')
        const data = {
          anidb: 0,
          anidbTotal: 0
        }
        if (arr && arr.length === 3) {
          const scoreStr = arr[2]
          if (!scoreStr.includes('N/A') && scoreStr.includes('(')) {
            const arr = scoreStr.split('(')
            data.anidb = Number(arr[0].trim())
            data.anidbTotal = Number(arr[1].replace(/\).*/g, ''))
          }

          if (data.anidb) {
            this.updateVIB(subjectId, {
              ...data,
              _loaded: getTimestamp()
            })
            return true
          }
        }
      }
    } catch {}

    return false
  }
}

/**
 * 手动解析日期字符串并创建日期对象
 *  - Sep 29, 2023
 * */
function parseDate(str: string) {
  const months: Record<string, number> = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11
  }
  const parts = str.split(' ')
  const month = months[parts[0]]
  const day = parseInt(parts[1], 10)
  const year = parseInt(parts[2], 10)
  return new Date(year, month, day)
}
