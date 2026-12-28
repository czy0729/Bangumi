/*
 * @Author: czy0729
 * @Date: 2026-06-29 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 超展开页列表筛选与数据映射工具
 */
import { rakuenStore, systemStore, userStore } from '@stores'
import { lastDate } from '@utils'
import { matchBlockedKeyword } from '@utils/app/keyword'
import { findSubjectCn } from '@utils/app/subject'
import { getIsBlocked, getIsBlockedUser } from '@utils/app/user'
import { IMG_DEFAULT_AVATAR, URL_DEFAULT_AVATAR } from '@constants'
import { AD_REPLIES_COUNT, WATAAME_LIMIT } from './ds'

import type { RakuenItem } from '@stores/rakuen/types'
import type { GroupTopicsItem, SearchReplyItem } from '@utils/kv/type'
import type { TopicId } from '@types'
import type { Wataame } from './ds'

/** 各 tab 的「我回复」对应的搜索来源 */
const REPLY_TYPE_SOURCE: Record<string, string> = {
  subject_reply: 'subject',
  ep_reply: 'episode',
  mono_reply_character: 'character',
  mono_reply_person: 'person'
}

/** 回复来源对应的超展开链接前缀 */
const REPLY_HREF_PREFIX: Record<string, string> = {
  group: '/rakuen/topic/group/',
  subject: '/rakuen/topic/subject/',
  episode: '/rakuen/topic/ep/',
  character: '/rakuen/topic/crt/',
  person: '/rakuen/topic/prsn/',
  blog: '/blog/'
}

/** 可作为搜索来源的回复类型 */
const REPLY_SEARCH_SOURCES = ['group', 'subject', 'episode', 'character', 'person', 'blog'] as const

/** 搜索结果命中词标记 */
const HIGHLIGHT_RE = /[\uE000\uE001]/g

/** 18x 关键字列表 */
const BLOCKED_KEYWORDS = ['gal', '性', '癖', '里番'] as const

/** 预编译正则：匹配数字 */
const RE_DIGITS = /\d+/g

/** 空规则列表占位, 无规则时避免每次分配 */
const NO_LIST: string[] = []

/** 匹配 userId, 有 userId 的头像可以跳转到用户空间 */
export function getUserId(avatar: string) {
  let userId: string
  const match = avatar?.match(/\/(\d+).jpg/)
  if (match) userId = match[1]
  return userId
}

/** 帖子 ID */
export function getTopicId(href: string = '') {
  return href.replace('/rakuen/topic/', '') as TopicId
}

/** 回复数 */
export function getReplyCount(replies: string = '') {
  const match = String(replies).match(RE_DIGITS)
  return match ? Number(match[0]) : 0
}

/** 小组名是否命中 18x 关键字 */
function is18xGroup(group: string = '') {
  const text = String(group).toLocaleLowerCase()
  return BLOCKED_KEYWORDS.some(keyword => matchBlockedKeyword(text, keyword))
}

/** 单个条目是否命中黑名单 (关键字/小组/用户/默认头像广告), 规则为空时零开销 */
function isBlockedRakuenItem(
  item: RakuenItem,
  index: number,
  blockKeywords: string[],
  blockGroups: string[],
  blockUserIds: string[],
  isBlockDefaultUser: boolean
): boolean {
  if (!blockKeywords.length && !blockGroups.length && !blockUserIds.length && !isBlockDefaultUser) {
    return false
  }

  const uuid = `Rakuen|${getTopicId(item.href)}|${index}`
  if (blockKeywords.length && getIsBlocked(blockKeywords, item.title || '', uuid)) return true
  if (blockGroups.length && getIsBlocked(blockGroups, findSubjectCn(item.group || ''), uuid)) {
    return true
  }
  if (
    blockUserIds.length &&
    getIsBlockedUser(blockUserIds, item.userName, item.userId || getUserId(item.avatar), uuid)
  ) {
    return true
  }

  return (
    isBlockDefaultUser &&
    item.avatar === IMG_DEFAULT_AVATAR &&
    getReplyCount(item.replies) < AD_REPLIES_COUNT
  )
}

/**
 * 筛选帖子列表
 *  - 屏蔽默认头像用户相关信息与 18x 关键字, 限制用户群体 (iOS 的游客和审核员) 强制屏蔽
 *  - 按黑名单配置剔除关键字/小组/绝交用户/默认头像广告条目, 保证剩余项下标与列表位置一致
 *  - 无规则或未命中时返回原数组, 保持引用稳定
 */
export function filterRakuenList(list: RakuenItem[]): RakuenItem[] {
  const { filterDefault, filter18x } = systemStore.setting
  const shouldFilterDefault = !!filterDefault || userStore.isLimit
  const shouldFilter18x = !!filter18x || userStore.isLimit
  const setting = (rakuenStore.setting || {}) as {
    blockKeywords?: string[]
    blockGroups?: string[]
    isBlockDefaultUser?: boolean
  }
  const blockKeywords = setting.blockKeywords || NO_LIST
  const blockGroups = setting.blockGroups || NO_LIST
  const blockUserIds = (rakuenStore.blockUserIds || NO_LIST) as string[]
  const isBlockDefaultUser = !!setting.isBlockDefaultUser

  if (
    !shouldFilterDefault &&
    !shouldFilter18x &&
    !blockKeywords.length &&
    !blockGroups.length &&
    !blockUserIds.length &&
    !isBlockDefaultUser
  ) {
    return list
  }

  // 命中首个需要剔除的项才分配新数组, 无剔除时保持原引用
  let result: RakuenItem[] | null = null
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i]
    if (
      (shouldFilterDefault && item?.avatar?.includes(URL_DEFAULT_AVATAR)) ||
      (shouldFilter18x && is18xGroup(item?.group)) ||
      isBlockedRakuenItem(
        item,
        i,
        blockKeywords,
        blockGroups,
        blockUserIds,
        isBlockDefaultUser
      )
    ) {
      if (!result) result = list.slice(0, i)
    } else if (result) {
      result.push(item)
    }
  }

  return result || list
}

/** 去掉服务端命中词标记 */
function stripHighlight(text: string) {
  return String(text || '').replace(HIGHLIGHT_RE, '')
}

/** 时间戳归一化为秒 */
function itemTime(ts?: number) {
  if (!ts) return { time: '', epoch: 0 }

  const epoch = ts > 1e11 ? Math.floor(ts / 1000) : ts
  return { time: lastDate(epoch, false), epoch }
}

/** 构造列表项, 默认走无头像的文字占位 */
function createItem(item: Partial<RakuenItem>): RakuenItem {
  return {
    group: '',
    groupHref: '',
    avatar: '',
    userId: '',
    userName: '',
    title: '',
    href: '',
    replies: '',
    time: '',
    epoch: 0,
    _placeholder: true,
    ...item
  }
}

/** 是否为各 tab 的「我回复」类型 */
export function isReplyType(type: string) {
  return Object.prototype.hasOwnProperty.call(REPLY_TYPE_SOURCE, type)
}

/** 从类型解析回复来源 */
export function getReplySource(type: string) {
  return REPLY_TYPE_SOURCE[type] ?? ''
}

/** 是否需要登录才能取数 */
export function isMyReplyType(type: string) {
  return isReplyType(type) || type.startsWith('all_reply_')
}

/** 从类型解析 wataame 来源 key, 与主站 HTML 的 type 同名不同域 */
export function getDataSourceKey(type: string) {
  if (isReplyType(type)) return getReplySource(type)
  if (type === 'all_hot') return 'hot'
  if (type.startsWith('all_reply_')) return type.replace('all_reply_', '')
  return ''
}

/** 是否走 wataame 数据源 */
export function isWataameType(type: string) {
  return !!getDataSourceKey(type)
}

/** 回复来源是否有效 */
export function isValidReplySource(key: string) {
  return (REPLY_SEARCH_SOURCES as readonly string[]).includes(key)
}

/** 24 小时内热门话题转成超展开列表项 */
export function mapGroupTopics(data: GroupTopicsItem[] = []): RakuenItem[] {
  return (Array.isArray(data) ? data : []).map(item => {
    const avatar = item.creator?.avatar?.small || ''
    return createItem({
      group: stripHighlight(item.group?.title || item.group?.name || ''),
      groupHref: item.group?.name ? `/group/${item.group.name}` : '',
      avatar,
      userId: String(item.creator?.id ?? ''),
      userName: stripHighlight(item.creator?.nickname || item.creator?.username || ''),
      title: stripHighlight(item.title || ''),
      href: `/rakuen/topic/group/${item.id}`,
      replies: String(item.replyCount ?? ''),
      ...itemTime(item.createdAt),
      _placeholder: !avatar
    })
  })
}

/** 搜索回复转成超展开列表项, 同一讨论只保留最新一条 */
export function mapReplies(data: SearchReplyItem[] = []): RakuenItem[] {
  const items = Array.isArray(data) ? data : []
  /** 讨论 key → 列表下标, 用于同讨论保留较新一条时原位替换 */
  const positions = new Map<string, number>()
  const timestamps = new Map<string, number>()
  const list: RakuenItem[] = []

  for (const item of items) {
    if (!item?.containerID) continue

    const key = `${item.source}:${item.containerID}`
    const timestamp = Number(item.createdAt) || 0
    const position = positions.get(key)

    // 首次出现决定展示位置, 后续同讨论只在更新时原位替换
    if (position === undefined) {
      positions.set(key, list.length)
      timestamps.set(key, timestamp)
      list.push(createReplyItem(item))
      continue
    }

    if (timestamp > (timestamps.get(key) || 0)) {
      timestamps.set(key, timestamp)
      list[position] = createReplyItem(item)
    }
  }

  return list
}

/** 搜索回复转成列表项 */
function createReplyItem(item: SearchReplyItem): RakuenItem {
  const prefix = REPLY_HREF_PREFIX[item.source] || REPLY_HREF_PREFIX.subject
  return createItem({
    group: stripHighlight(item.parentName || ''),
    title: stripHighlight(item.containerTitle || `#${item.containerID}`),
    href: `${prefix}${item.containerID}`,
    // v1/search/replies 不返回容器回复数, 列表 +N 无数据源
    replies: '',
    ...itemTime(item.createdAt)
  })
}

/** wataame 列表分页信息, 页数一律由已拉取条数换算, 与服务端回显的 limit 无关 */
export function getWataamePagination(total: number, offset: number) {
  const page = Math.max(1, Math.ceil(offset / WATAAME_LIMIT))
  if (!total) return { page, pageTotal: page }

  return {
    page,
    pageTotal: Math.max(page, Math.ceil(total / WATAAME_LIMIT))
  }
}

/** wataame 列表是否还能加载更多 */
export function hasMoreWataame(data: Wataame) {
  return (data._offset || 0) < (data._total || 0)
}

/** 合并两批 wataame 列表, 同一链接只保留先出现的一条 */
export function mergeWataame(previous: RakuenItem[], next: RakuenItem[]) {
  const seen = new Set<string>()
  const list: RakuenItem[] = []
  for (const item of previous.concat(next)) {
    // 空链接无法作为唯一标识, 不参与去重, 否则占位条目会被互相合并
    if (item.href) {
      if (seen.has(item.href)) continue
      seen.add(item.href)
    }

    list.push(item)
  }
  return list
}
