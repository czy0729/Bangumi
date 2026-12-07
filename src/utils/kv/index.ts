/*
 * @Author: czy0729
 * @Date: 2022-06-23 01:47:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 16:30:00
 */
import Constants from 'expo-constants'
import { WEB } from '@constants/device'
import { ensureCacheLimit } from '../cache'
import { isDevtoolsOpen } from '../dom'
import { axios } from '../thirdParty'
import Crypto from '../thirdParty/crypto'
import hash from '../thirdParty/hash'
import { getTimestamp } from '../utils'
import { err, log } from './utils'
import {
  HEADERS,
  HOST,
  HOST_C2,
  HOST_C2_CONFIG,
  HOST_COMPLETIONS,
  HOST_PIC_LIST,
  HOST_RY_MK,
  HOST_RY_MK_AI,
  UPDATE_CACHE_MAP,
  UPDATE_CACHE_MAX
} from './ds'

import type { TranslateResult, UserId } from '@types'
import type {
  GenerateType,
  HeatmapDataType,
  Result,
  ResultAvatarHistory,
  ResultCollectList,
  ResultCompletions,
  ResultGenerate,
  ResultGroupTopics,
  ResultHeatmap,
  ResultPicList,
  ResultPicListResponse,
  ResultRecommendTopics,
  ResultSearch,
  ResultTemp,
  SearchBlogItem,
  SearchGroupItem,
  SearchGroupTopicItem,
  SearchIndexItem,
  SearchReplyItem,
  SearchSubjectTopicItem,
  SearchUserItem
} from './type'

let userAgent = ''

/** 获取 */
export async function get<T = unknown>(key: string): Promise<T | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  // 部分没有登录的用户, 出现了预料之外的请求, 统一过滤掉
  if (typeof key !== 'string' || key.includes('_undefined') || /["//]/.test(key)) {
    return Promise.reject('denied')
  }

  try {
    const { data } = await axios<string>({
      method: 'get',
      url: `${HOST}/v1/get/${key}`
    })

    const response = Crypto.get<Result<T>>(data)
    if (response?.code === 200) return response?.data
  } catch (error) {
    err('get', error, key)
  }

  return null
}

/** 批量获取 */
export async function gets<
  T = unknown,
  K extends keyof T = keyof T,
  Keys extends readonly string[] = string[]
>(
  keys: Keys,
  picker?: K[]
): Promise<
  | {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      [P in Keys[number]]: T | null
    }
  | null
> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  const query: {
    data: {
      keys: Keys
      picker?: K[]
    }
  } = {
    data: { keys }
  }
  if (picker) query.data.picker = picker

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/get`,
      headers: HEADERS,
      ...query
    })

    const response = Crypto.get<Result<Record<Keys[number], T | null>>>(data)
    if (response?.code === 200) {
      log('gets', { keys: keys.slice(0, 8), length: keys.length })
      return response.data
    }
  } catch (error) {
    err('gets', { keys: keys.slice(0, 8), length: keys.length }, error)
  }

  return null
}

/** 更新 */
export async function update(
  key: string,
  value: string | object,
  updateTS: boolean = true,
  allowWebCommit: boolean = false,
  fingerCheck: boolean = true
): Promise<Result | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  // 部分没有登录的用户, 出现了预料之外的请求, 统一过滤掉
  if (typeof key !== 'string' || key.includes('_undefined') || /["//]/.test(key)) {
    return Promise.reject('denied')
  }

  if (WEB && !allowWebCommit) return

  const fingerValue =
    typeof value === 'string'
      ? { key, value, updateTS }
      : { key, value: { ...value, _loaded: true }, updateTS }
  if (fingerCheck) {
    const finger = hash(JSON.stringify(fingerValue)).slice(0, 4)
    if (UPDATE_CACHE_MAP.has(finger)) return

    UPDATE_CACHE_MAP.set(finger, true)
    ensureCacheLimit(UPDATE_CACHE_MAP, UPDATE_CACHE_MAX)
    log('update', { key, finger })
  } else {
    log('update', { key })
  }

  const payload =
    typeof value === 'string'
      ? value
      : updateTS
      ? { ...value, ts: getTimestamp() }
      : { ts: getTimestamp(), ...value }

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/update`,
      headers: HEADERS,
      data: { key, value: payload }
    })

    return Crypto.get(data)
  } catch (error) {
    err('update', { key }, error)
  }

  return null
}

/** 查询在线 */
export async function onlines(): Promise<Record<UserId, string> | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'get',
      url: `${HOST}/v1/online/get`
    })

    const response = Crypto.get<Result<Record<UserId, string>>>(data)
    if (response?.code === 200) return response?.data || {}
  } catch (error) {
    err('onlines', error)
  }

  return null
}

/** 在线上报 */
export async function report(userID: string | number): Promise<Result | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/online/report`,
      headers: HEADERS,
      data: { userID }
    })

    return Crypto.get<Result>(data)
  } catch (error) {
    err('report', error)
  }

  return null
}

/** 是否收藏 */
export async function is(userID: string | number, topicID: string): Promise<Result | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'get',
      url: `${HOST}/v1/collect/user/is?topicID=${topicID}&userID=${userID}`
    })

    return Crypto.get<Result>(data)
  } catch (error) {
    err('is', error)
  }

  return null
}

/** 收藏 */
export async function collect(
  userID: string | number,
  topicID: string,
  value: boolean = true
): Promise<Result | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/collect/user/update`,
      headers: HEADERS,
      data: {
        topicID,
        userID,
        collect: value
      }
    })

    return Crypto.get<Result>(data)
  } catch (error) {
    err('collect', error)
  }

  return null
}

/** 所有收藏 */
export async function collectList(userID: string | number): Promise<ResultCollectList | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'get',
      url: `${HOST}/v1/collect/user/list?userID=${userID}`
    })

    return Crypto.get<ResultCollectList>(data)
  } catch (error) {
    err('collectList', error)
  }

  return null
}

/** 临时文件 */
export async function temp(
  fileName: string,
  fileContent: string,
  fileExpire?: -1 | undefined
): Promise<ResultTemp | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/temp/upload`,
      headers: HEADERS,
      data: {
        fileName,
        fileContent,
        fileExpire
      }
    })

    return Crypto.get<ResultTemp>(data)
  } catch (error) {
    err('temp', error)
  }

  return null
}

/** 下载文件 */
export function download(downloadKey: string) {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  return `${HOST}/v1/temp/download/${downloadKey}`
}

/**
 * 分词
 * @returns [关键词, 权重小数字符串][]
 * */
export async function extract(q: string) {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/jieba/extract`,
      headers: HEADERS,
      data: {
        sentence: q,
        threshold: Math.max(10, Math.min(80, Math.ceil(q.length / 40)))
      }
    })

    const response = Crypto.get<
      {
        word: string
        weight: number
      }[]
    >(data)
    return response.map(item => [item.word, item.weight.toFixed(3)]) as [string, string][]
  } catch (error) {
    err('extract', error)
  }

  return null
}

/** 收藏排名 */
export async function collectRank(count: number = 300) {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/collect/rank`,
      headers: HEADERS,
      data: {
        // startTime: dayjs().subtract(30, 'day').unix(),
        // endTime: dayjs().unix(),
        // startsWith,
        count
      }
    })

    return Crypto.get<Result>(data)
  } catch (error) {
    err('collectRank', error)
  }

  return null
}

/** 收藏排名 */
export async function list(count: number = 100) {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<string>({
      method: 'post',
      url: `${HOST}/v1/collect/rank`,
      headers: HEADERS,
      data: {
        // startTime: dayjs().subtract(30, 'day').unix(),
        // endTime: dayjs().unix(),
        // startsWith,
        count
      }
    })

    return Crypto.get<Result>(data)
  } catch (error) {
    err('list', error)
  }

  return null
}

/** 生成翻译缓存 key */
function lxKey(text: string) {
  const q = text.split('\r\n').join('\n')
  return `fanyi_glm_${hash(q)}`
}

/** 查询翻译云缓存 */
export async function lxCache(text: string): Promise<false | TranslateResult> {
  const k = lxKey(text)
  const cache = await get<{ data: TranslateResult }>(k)
  if (Array.isArray(cache?.data) && cache.data.length) return cache.data
  return false
}

export async function lx(text: string, advance?: boolean): Promise<false | TranslateResult> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  // 云缓存, 因每个月免费翻译额度有限, 避免过多调用
  const cache = await lxCache(text)
  if (cache) return cache

  const k = lxKey(text)
  const responseText = await completions(
    '你是一位擅长自然语言表达的日语到中文翻译，请让译文自然流畅、符合中文口语习惯，但不要添加解释或注释。',
    '',
    text,
    advance
  )
  if (typeof responseText !== 'string' || !responseText.trim().length) return false

  const response = responseText.trim()
  const transResult =
    // splitAndKeepPunctuation(response)
    [response].map(item => ({
      src: '',
      dst: item
    }))
  setTimeout(() => {
    update(k, {
      data: transResult
    })
  }, 0)

  return transResult
}

export async function completions(
  prompt: string,
  roleSystem: string,
  roleUser: string,
  advance?: boolean
) {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    if (advance) {
      const version = await get('completions_v')
      if (version === '2') return c2(prompt, roleSystem, roleUser)
    }

    const response = await axios<ResultCompletions>({
      method: 'post',
      url: HOST_COMPLETIONS,
      headers: {
        ...HEADERS,
        'Content-Type': 'application/json'
      },
      data: {
        messages: [
          {
            role: 'system',
            content: `${prompt}${roleSystem}`
          },
          {
            role: 'user',
            content: roleUser
          }
        ],
        temperature: 1.2
      }
    })

    const text = response?.data?.choices?.[0]?.message?.content || ''
    return text
  } catch (error) {
    err('completions', error)
  }

  return ''
}

async function c2(prompt: string, roleSystem: string, roleUser: string) {
  if (!userAgent) userAgent = await Constants.getWebViewUserAgentAsync()

  try {
    const response = await axios<ResultCompletions>({
      method: 'post',
      url: HOST_C2,
      headers: {
        ...(JSON.parse(HOST_C2_CONFIG) as Record<string, string>),
        'User-Agent': userAgent
      },
      data: {
        messages: [
          {
            role: 'system',
            content: `${prompt}${roleSystem}`
          },
          {
            role: 'user',
            content: roleUser
          }
        ],
        temperature: 1.2,
        model: 'gemini-2.0-flash-exp',
        stream: false
      }
    })

    const text = response?.data?.choices?.[0]?.message?.content || ''
    return text
  } catch (error) {
    err('c2', error)
  }

  return ''
}

/**
 * @param type 页面类型
 *   - subject        /subject/:id          条目页
 *   - subject_topic  /subject/topic/:id    条目讨论版
 *   - group_topic    /group/topic/:id      小组帖子
 *   - blog           /blog/:id             日志
 *   - user           /user/:username       用户空间
 *   - ep             /ep/:id               章节
 *   - character      /character/:id 或 /person/:id  角色/人物
 * @param id 页面 ID，user 类型时为用户名
 * @param regenerate 是否强制重新生成
 * @param customPrompt 自定义提示词
 * */
export async function generate(
  type: GenerateType = 'subject',
  id: string | number,
  regenerate: boolean = false,
  customPrompt?: string
): Promise<string> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  if (!userAgent) userAgent = await Constants.getWebViewUserAgentAsync()

  try {
    const body: {
      type: GenerateType
      id: string | number
      regenerate: boolean
      subKind?: GenerateType
      customPrompt?: string
    } = { type, id, regenerate }
    if (type === 'person' || type === 'character') {
      body.type = 'character'
      body.subKind = type
    }
    if (customPrompt) body.customPrompt = customPrompt

    log('generate', { body })
    const { data } = await axios<ResultGenerate>({
      method: 'post',
      url: `${HOST_RY_MK_AI}/generate`,
      headers: {
        ...(JSON.parse(HOST_C2_CONFIG) as Record<string, string>),
        'User-Agent': userAgent
      },
      data: body
    })

    return data?.text || ''
  } catch (error) {
    err('generate', error)
  }

  return ''
}

export async function picList(prefix: string, maxKeys: number = 100): Promise<ResultPicList> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<ResultPicListResponse>({
      method: 'get',
      url: `${HOST_PIC_LIST}?prefix=${decodeURIComponent(prefix)}&maxKeys=${maxKeys}`
    })

    if (data?.success && Array.isArray(data?.files) && data.files.length) {
      return data.files
    }
  } catch (error) {
    err('picList', error)
  }

  return null
}

/**
 * 拉取单一类型的热力图数据
 *
 * @param username 用户名或用户 id
 * @param type 数据类型
 */
async function heatmapByType(username: UserId, type: HeatmapDataType): Promise<ResultHeatmap> {
  if (!userAgent) userAgent = await Constants.getWebViewUserAgentAsync()

  const response = await axios<ResultHeatmap>({
    method: 'get',
    url: `${HOST_RY_MK}/heatmap/${type}/${username}`,
    headers: {
      'User-Agent': userAgent
    }
  })

  return response?.data || []
}

/**
 * 热力图数据
 *  - 服务端没有 all 接口, 全部由调用方把时间胶囊与社区合并
 *
 * @param username 用户名或用户 id
 * @param type 数据类型, 默认时间胶囊
 */
export async function heatmap(
  username: UserId,
  type: HeatmapDataType = 'timeline'
): Promise<false | ResultHeatmap> {
  try {
    return await heatmapByType(username, type)
  } catch (error) {
    err('heatmap', error)
  }

  return false
}

export async function groupTopics(
  username: UserId,
  options: {
    target?: 'all' | 'title' | 'content'
    minReplies?: number
    includeBlocked?: boolean
    exact?: boolean
    sort?: SearchSort
    limit?: number
    offset?: number
  } = {}
): Promise<ResultGroupTopics | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  const {
    target = 'title',
    minReplies = 0,
    includeBlocked = false,
    exact = false,
    sort = 'newest',
    limit = 100,
    offset = 0
  } = options

  try {
    const { data } = await axios<ResultGroupTopics>({
      method: 'get',
      url: `${HOST_RY_MK}/v1/group-topics?user=${username}&target=${target}&min_replies=${minReplies}&include_blocked=${includeBlocked}&exact=${exact}&sort=${sort}&limit=${limit}&offset=${offset}`
    })

    const response = data
    // 空结果也算成功, 只有异常才返回 null
    if (response?.pagination) return response
  } catch (error) {
    err('groupTopics', error)
  }

  return null
}

export async function searchGroupTopics(
  q: string,
  options: {
    target?: 'all' | 'title' | 'content'
    minReplies?: number
    includeBlocked?: boolean
    exact?: boolean
    sort?: SearchSort
    after?: string
    limit?: number
    offset?: number
  } = {}
): Promise<ResultGroupTopics | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  const {
    target = 'title',
    minReplies = 0,
    includeBlocked = false,
    exact = false,
    sort = 'newest',
    after,
    limit = 20,
    offset = 0
  } = options

  try {
    const { data } = await axios<ResultGroupTopics>({
      method: 'get',
      url: [
        `${HOST_RY_MK}/v1/group-topics?q=${encodeURIComponent(q)}`,
        `target=${target}`,
        `min_replies=${minReplies}`,
        `include_blocked=${includeBlocked}`,
        `exact=${exact}`,
        `sort=${sort}`,
        after ? `after=${after}` : '',
        `limit=${limit}`,
        `offset=${offset}`
      ]
        .filter(Boolean)
        .join('&')
    })

    const response = data
    // 空结果也算成功, 只有异常才返回 null
    if (response?.pagination) return response
  } catch (error) {
    err('searchGroupTopics', error)
  }

  return null
}

/**
 * 搜索端点: v1/search 系列返回扁平字段 (creatorName / parentName), 与上面
 * v1/group-topics 的嵌套结构 (creator / group) 不是同一个端点
 */
const SEARCH_ENDPOINTS = {
  groupTopics: 'group-topics',
  subjectTopics: 'subject-topics',
  users: 'users',
  groups: 'groups',
  blogs: 'blogs',
  indexes: 'indexes',
  replies: 'replies'
} as const

type SearchEndpoint = (typeof SEARCH_ENDPOINTS)[keyof typeof SEARCH_ENDPOINTS]

/** 搜索排序 */
export type SearchSort = 'match' | 'newest' | 'oldest' | 'replies'

export type SearchOptions = {
  /** 关键词, 支持 exact:/include:nsfw/user:/group: 等指令 */
  q?: string

  /** 排序 */
  sort?: SearchSort

  /** 每页条数 */
  limit?: number

  /** 偏移 */
  offset?: number

  /** 回复来源, 仅 replies 端点使用 */
  source?: string
}

/** 通用搜索请求 */
async function searchEncore<T>(
  endpoint: SearchEndpoint,
  options: SearchOptions = {}
): Promise<ResultSearch<T> | null> {
  // 声明返回 null, 这里也按 null 处理, 调用方无需为 devtools 场景单独 catch
  if (isDevtoolsOpen()) return null

  const { q = '', sort = 'match', limit = 20, offset = 0, source } = options

  try {
    const query = [
      `q=${encodeURIComponent(q)}`,
      `sort=${sort}`,
      `limit=${limit}`,
      `offset=${offset}`,
      source ? `source=${source}` : ''
    ]
      .filter(Boolean)
      .join('&')

    const { data } = await axios<ResultSearch<T>>({
      method: 'get',
      url: `${HOST_RY_MK}/v1/search/${endpoint}?${query}`
    })

    // 空结果也算成功, 只有异常才返回 null
    if (data?.pagination) return data
  } catch (error) {
    err('searchEncore', endpoint, error)
  }

  return null
}

/** 搜索帖子 */
export function searchEncoreGroupTopics(options?: SearchOptions) {
  return searchEncore<SearchGroupTopicItem>(SEARCH_ENDPOINTS.groupTopics, options)
}

/** 搜索讨论 */
export function searchEncoreSubjectTopics(options?: SearchOptions) {
  return searchEncore<SearchSubjectTopicItem>(SEARCH_ENDPOINTS.subjectTopics, options)
}

/** 搜索用户 */
export function searchEncoreUsers(options?: SearchOptions) {
  return searchEncore<SearchUserItem>(SEARCH_ENDPOINTS.users, options)
}

/** 搜索小组 */
export function searchEncoreGroups(options?: SearchOptions) {
  return searchEncore<SearchGroupItem>(SEARCH_ENDPOINTS.groups, options)
}

/** 搜索日志 */
export function searchEncoreBlogs(options?: SearchOptions) {
  return searchEncore<SearchBlogItem>(SEARCH_ENDPOINTS.blogs, options)
}

/** 搜索目录 */
export function searchEncoreIndexes(options?: SearchOptions) {
  return searchEncore<SearchIndexItem>(SEARCH_ENDPOINTS.indexes, options)
}

/** 搜索回复 */
export function searchEncoreReplies(options?: SearchOptions) {
  return searchEncore<SearchReplyItem>(SEARCH_ENDPOINTS.replies, options)
}

export async function recommendTopics(
  topicId: number,
  options: {
    limit?: number
    offset?: number
  }
): Promise<ResultRecommendTopics | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  const { limit = 10, offset = 0 } = options

  try {
    const { data } = await axios<ResultRecommendTopics>({
      method: 'get',
      url: `${HOST_RY_MK}/recommend/topics/${topicId}?limit=${limit}&offset=${offset}`
    })

    if (data?.recommendations?.length) return data
  } catch (error) {
    err('recommendTopics', error)
  }

  return null
}

/** 历史头像 */
export async function avatarHistory(username: UserId): Promise<ResultAvatarHistory | null> {
  if (isDevtoolsOpen()) return Promise.reject('denied')

  try {
    const { data } = await axios<ResultAvatarHistory>({
      method: 'get',
      url: `${HOST_RY_MK}/search/users/${username}/avatars`
    })

    if (data?.history?.length) return data
  } catch (error) {
    err('avatarHistory', error)
  }

  return null
}

/** 历史头像图片地址 */
export function avatarImageUrl(url?: string): string {
  let originalUrl = String(url || '')
  if (!originalUrl) return ''

  if (originalUrl.startsWith('//')) originalUrl = `https:${originalUrl}`

  if (/_[\w-]+\.(jpg|jpeg|png|gif|webp)$/i.test(originalUrl.split('?')[0])) return originalUrl

  return `${HOST_RY_MK}/search/avatar/proxy?url=${encodeURIComponent(originalUrl)}`
}
