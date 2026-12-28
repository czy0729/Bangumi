/*
 * @Author: czy0729
 * @Date: 2023-04-24 03:04:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 03:12:13
 */
import { toJS } from 'mobx'
import { confirm, info, sleep } from '@utils'
import { logger } from '@utils/dev'
import fetch, { xhr } from '@utils/fetch'
import { fetchCollectionSingleV0, request } from '@utils/fetch.v0'
import { SORT } from '@utils/subject/anime'
import {
  API_COLLECTION_ACTION,
  API_SUBJECT_UPDATE_WATCHED,
  API_USERS_SUBJECT_COLLECTION,
  COLLECTION_STATUS,
  FROZEN_FN,
  HTML_ACTION_SUBJECT_INTEREST_UPDATE,
  HTML_ACTION_SUBJECT_SET_WATCHED
} from '@constants'
import subjectStore from '../subject'
import userStore from '../user'
import { isCollection } from './common'
import Fetch from './fetch'

import type {
  CollectionItem,
  CollectionStatus,
  CollectionStatusCn,
  ResponseApi,
  SubjectId,
  SubjectType,
  UserId
} from '@types'
import type { HeatmapType } from '@utils/kv/type'
import type { SubmitManageModalValues } from '../ui/types'
import type { Collection, CollectionUpdateResult, UserCollections } from './types'

function hasProgress(value?: string | number) {
  return /^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value))
}

function submitHTML(args: Parameters<typeof xhr>[0]) {
  return new Promise<CollectionUpdateResult>(resolve => {
    const timeout = setTimeout(() => resolve('unknown'), 15000)
    const finish = (result: CollectionUpdateResult) => {
      clearTimeout(timeout)
      resolve(result)
    }
    try {
      xhr(
        args,
        html => {
          const loggedIn =
            typeof html === 'string' && /href=["'][^"']*\/logout\/[a-z0-9]+/i.test(html)
          finish(loggedIn ? 'success' : 'failed')
        },
        () => finish('failed')
      )
    } catch {
      finish('failed')
    }
  })
}

function normalizeTags(value: readonly string[] | string) {
  const items = typeof value === 'string' ? value.split(/\s+/) : value
  return Array.from(new Set(items.map(tag => tag.trim()).filter(Boolean))).sort()
}

function matches(data: Collection, values: SubmitManageModalValues) {
  const { status, tags, comment, rating, privacy } = values
  const expectedTags = tags === undefined ? null : normalizeTags(tags)
  const actualTags = normalizeTags(data.tag)
  return (
    data.status.type === status &&
    (expectedTags === null ||
      (actualTags.length === expectedTags.length &&
        actualTags.every((tag, index) => tag === expectedTags[index]))) &&
    (comment === undefined || data.comment === comment) &&
    (rating === undefined || data.rating === Number(rating)) &&
    (privacy === undefined || data.private === Number(privacy))
  )
}

export default class Action extends Fetch {
  /** 设置瓷砖数据类型: 全应用唯一, 本地化保存 */
  setMosaicTileType = (type: HeatmapType) => {
    this.setState({ mosaicTileType: type })
    this.save('mosaicTileType')
  }

  /** 用户收藏按网站评分本地排序后入库 */
  sortUserCollectionsByScore = async (
    userId: UserId,
    subjectType: SubjectType,
    type: CollectionStatus,
    shouldAbort?: () => boolean,
    tag = '',
    pending?: UserCollections
  ) => {
    const current = () => pending || this.userCollections(userId, subjectType, type, tag)
    const subjectIds = current().list.map(item => item.id)

    await subjectStore.init('rank')
    await subjectStore.init('nsfw')
    await subjectStore.fetchRanks(subjectIds)

    // 评分获取期间列表可能被刷新, 排序必须基于最新数据
    const data = current()
    const list = data.list
      .slice()
      .sort((a, b) => SORT.rating(subjectStore.rank(a.id), subjectStore.rank(b.id), 's', 'r'))

    // 已有更新的请求链时放弃写回, 避免覆盖新结果
    if (shouldAbort?.()) return false

    const key = 'userCollections'
    const stateKey = this.userCollectionsKey(userId, subjectType, type, tag)
    this.setState({
      [key]: {
        [stateKey]: {
          ...data,
          list: toJS(list)
        }
      }
    })

    // 只本地化自己的收藏概览
    if (userId === userStore.userInfo.username || userId === userStore.myUserId) {
      this.saveUserCollections()
    }

    return true
  }

  /** 主动删除列表中一个条目数据 */
  removeOneInUserCollections = (args: {
    userId: UserId
    subjectType: SubjectType
    type: CollectionStatus
    subjectId: SubjectId
  }) => {
    const { userId, subjectType, type, subjectId } = args || {}
    if (!subjectId) return false

    const stateKey = this.userCollectionsKey(userId, subjectType, type)
    const userCollections: Record<string, UserCollections> = {}
    for (const [key, data] of Object.entries(this.state.userCollections)) {
      if (key !== stateKey && !key.startsWith(`${stateKey}|`)) continue
      const list = data.list.filter(item => item.id != subjectId)
      if (list.length !== data.list.length) userCollections[key] = { ...data, list }
    }
    if (!Object.keys(userCollections).length) return false
    this.setState({ userCollections })
    this.saveUserCollections()
    return true
  }

  /** 移除一个条目收藏信息 */
  removeCollection = (subjectId: SubjectId) => {
    this.invalidateCollection(subjectId)
    const STATE_KEY = 'collection'
    const ITEM_KEY = subjectId

    try {
      delete this.state[STATE_KEY][ITEM_KEY]
      this.save(STATE_KEY)
    } catch (error) {
      this.error('removeCollection', error)
    }

    return true
  }

  /** 移除一个条目收藏状态 */
  removeStatus = (subjectId: SubjectId) => {
    const STATE_KEY = 'collectionStatus'
    const ITEM_KEY = subjectId

    this.setState({
      [STATE_KEY]: {
        [ITEM_KEY]: '' as CollectionStatusCn
      }
    })
    this.save(STATE_KEY)

    return true
  }

  /** 清空指定用户收藏概览数据（用于切换排序方向等场景） */
  clearUserCollections = (
    userId: UserId,
    subjectType: SubjectType,
    type: CollectionStatus,
    forMilestone: boolean = false
  ) => {
    const STATE_KEY = forMilestone ? 'userCollectionsForMilestone' : 'userCollections'
    const ITEM_KEY = `${userId}|${subjectType}|${type}`

    this.setState({
      [STATE_KEY]: {
        [ITEM_KEY]: {
          list: [],
          pagination: { page: 0, pageTotal: 0 },
          _loaded: 0
        }
      }
    })
  }

  // -------------------- action --------------------
  private showFailNotice = true

  /** 受限条目与写入结果回查使用 v0 完整表单，不写入旧 API 缓存。 */
  readCollectionV0 = async (subjectId: SubjectId): Promise<ResponseApi<Collection> | null> => {
    const userId = userStore.myUserId
    if (!userId) return null
    try {
      const data = await request<ResponseApi<CollectionItem>>(
        API_USERS_SUBJECT_COLLECTION(userId, subjectId)
      )
      if (
        !data ||
        data.error ||
        (data.code !== undefined && data.code !== 200) ||
        userId !== userStore.myUserId ||
        String(data.subject_id) !== String(subjectId) ||
        typeof data.private !== 'boolean'
      )
        return null
      const item = {
        user: { id: userId },
        status: { type: COLLECTION_STATUS.find(row => row.title === String(data.type))?.value },
        private: Number(data.private),
        rating: data.rate,
        tag: data.tags,
        comment: data.comment
      }
      return isCollection(item) ? item : null
    } catch (error) {
      logger.error('Collection', 'readCollectionV0', error)
      return null
    }
  }

  /** 提交收藏，异常响应与网页兜底按实际提交字段回查。 */
  doUpdateCollection = async (
    args: SubmitManageModalValues & { noConsole?: boolean }
  ): Promise<CollectionUpdateResult> => {
    const { subjectId, status, tags, comment, rating, privacy, noConsole = false } = args
    const userId = userStore.myUserId
    const interest = COLLECTION_STATUS.find(row => row.value === status)?.title
    if (!userId || !subjectId || !interest) return 'failed'
    this.invalidateCollection(subjectId)
    const before = this.collection(subjectId)
    const unchanged =
      isCollection(before) && String(before.user?.id) === String(userId) && matches(before, args)
    const fields = { tags, comment, rating, privacy }
    const data = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined)
    )
    let response: ResponseApi<Collection>
    try {
      response = (await fetch({
        url: API_COLLECTION_ACTION(subjectId),
        method: 'POST',
        data: { status, ...data },
        noConsole
      })) as ResponseApi<Collection>
    } catch (error) {
      logger.error('Collection', 'doUpdateCollection', error)
      if ((error as Error)?.message === 'denied') return 'failed'
    }

    if (userId !== userStore.myUserId) return 'unknown'
    if (response?.code === 404) {
      if (!userStore.formhash) return 'failed'
      const result = await submitHTML({
        url: HTML_ACTION_SUBJECT_INTEREST_UPDATE(subjectId, userStore.formhash),
        data: { referer: 'subject', interest, ...data, update: '保存' },
        noConsole
      })
      if (userId !== userStore.myUserId) return 'unknown'
      const verified = result === 'success' ? await this.verifyCollection(args, userId) : result
      if (verified !== 'success' && this.showFailNotice) {
        confirm(
          `此次提交可能未成功。若为登录状态已过期，请重新登录后再试；管理 NSFW 条目需账号注册满三个月，且已在网页端设置页面勾选「显示受限条目内容」。\n若还没能解决，可尝试联系作者。`,
          FROZEN_FN,
          '提示',
          () => {
            this.showFailNotice = false
          },
          '知道了',
          '暂不再提示'
        )
      }
      return verified
    }

    if (response?.error || (response?.code !== undefined && response.code !== 200)) return 'failed'
    if (
      isCollection(response) &&
      String(response.user?.id) === String(userId) &&
      matches(response, args)
    )
      return 'success'
    if (unchanged) return 'unknown'
    return this.verifyCollection(args, userId)
  }

  private verifyCollection = async (
    values: SubmitManageModalValues,
    userId: UserId
  ): Promise<CollectionUpdateResult> => {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) await sleep(600)
      const item = await this.readCollectionV0(values.subjectId)
      if (!item || userId !== userStore.myUserId) return 'unknown'
      if (matches(item, values)) return 'success'
    }
    return 'failed'
  }

  /** 更新书籍章节 */
  doUpdateBookEp = (args: { subjectId: SubjectId; chap?: string; vol?: string }) => {
    const { subjectId, chap, vol } = args || {}
    const data: Record<string, string> = {}
    if (hasProgress(chap)) data.watched_eps = chap
    if (hasProgress(vol)) data.watched_vols = vol
    if (!subjectId || !Object.keys(data).length) return Promise.resolve(false)
    return fetch({ url: API_SUBJECT_UPDATE_WATCHED(subjectId), method: 'POST', data })
  }

  /** 输入框更新章节进度，网页提交后核对本次写入的字段。 */
  doUpdateSubjectEp = async (
    args: {
      subjectId: SubjectId
      watchedEps?: string | number
      watchedVols?: string | number
      noConsole?: boolean
    },
    success?: () => void
  ) => {
    const { subjectId, watchedEps, watchedVols, noConsole = false } = args || {}
    const userId = userStore.myUserId
    const eps = hasProgress(watchedEps)
    const vols = hasProgress(watchedVols)
    if (!userId || !subjectId || (!eps && !vols)) return false
    const data: Record<string, string | number> = { referer: 'subject', submit: '更新' }
    if (eps) data.watchedeps = watchedEps
    if (vols) data.watched_vols = watchedVols

    const fail = () => {
      if (!noConsole) info('进度更新未确认，请稍后刷新查看')
      return false
    }
    const result = await submitHTML({
      url: HTML_ACTION_SUBJECT_SET_WATCHED(subjectId),
      data,
      noConsole
    })
    if (result !== 'success' || userId !== userStore.myUserId) return fail()
    const item = await fetchCollectionSingleV0(userId, subjectId).catch(() => null)
    if (
      !item ||
      userId !== userStore.myUserId ||
      String(item.subject_id) !== String(subjectId) ||
      (eps && item.ep_status !== Number(watchedEps)) ||
      (vols && item.vol_status !== Number(watchedVols))
    )
      return fail()
    try {
      await success?.()
    } catch (error) {
      logger.error('Collection', 'doUpdateSubjectEp', error)
    }
    return true
  }
}
