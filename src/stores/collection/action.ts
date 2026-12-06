/*
 * @Author: czy0729
 * @Date: 2023-04-24 03:04:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 03:12:13
 */
import { toJS } from 'mobx'
import { confirm, sleep } from '@utils'
import { logger } from '@utils/dev'
import fetch, { xhr } from '@utils/fetch'
import { fetchCollectionSingleV0 } from '@utils/fetch.v0'
import { SORT } from '@utils/subject/anime'
import {
  API_COLLECTION_ACTION,
  API_SUBJECT_UPDATE_WATCHED,
  FROZEN_FN,
  HTML_ACTION_SUBJECT_INTEREST_UPDATE,
  HTML_ACTION_SUBJECT_SET_WATCHED,
  MODEL_COLLECTION_STATUS
} from '@constants'
import subjectStore from '../subject'
import userStore from '../user'
import Fetch from './fetch'

import type {
  CollectionStatus,
  CollectionStatusCn,
  CollectionStatusValue,
  SubjectId,
  SubjectType,
  UserId
} from '@types'
import type { HeatmapType } from '@utils/kv/type'
import type {
  CollectionUpdateResult,
  UpdateCollectionPrivacy,
  UpdateCollectionStatus
} from './types'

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
    shouldAbort?: () => boolean
  ) => {
    const subjectIds = this.userCollections(userId, subjectType, type).list.map(item => item.id)

    await subjectStore.init('rank')
    await subjectStore.init('nsfw')
    await subjectStore.fetchRanks(subjectIds)

    // 评分获取期间列表可能被刷新, 排序必须基于最新数据
    const data = this.userCollections(userId, subjectType, type)
    const list = data.list
      .slice()
      .sort((a, b) => SORT.rating(subjectStore.rank(a.id), subjectStore.rank(b.id), 's', 'r'))

    // 已有更新的请求链时放弃写回, 避免覆盖新结果
    if (shouldAbort?.()) return false

    const key = 'userCollections'
    const stateKey = `${userId}|${subjectType}|${type}`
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

    const key = 'userCollections'
    const stateKey = `${userId}|${subjectType}|${type}`
    const data = this.userCollections(userId, subjectType, type)
    this.setState({
      [key]: {
        [stateKey]: {
          ...data,
          list: data.list.filter(item => item.id != subjectId)
        }
      }
    })

    this.save(key)
    return true
  }

  /** 移除一个条目收藏信息 */
  removeCollection = (subjectId: SubjectId) => {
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

  /**
   * 提交条目收藏
   *  - success 确认成功, failed 明确失败, unknown 无法确认
   *  - 网络异常与网页兜底先回查真实状态再定论
   */
  doUpdateCollection = (args: {
    subjectId: SubjectId
    status?: UpdateCollectionStatus
    tags?: string
    comment?: string
    rating?: string | number
    privacy?: UpdateCollectionPrivacy
    noConsole?: boolean
  }) => {
    const { subjectId, status, tags, comment, rating, privacy, noConsole = false } = args || {}

    // 提交前状态: 回查只有在该状态确实变化时才能证明本次提交生效
    const before = this.collection(subjectId)?.status?.type || ''

    return new Promise<CollectionUpdateResult>(async resolve => {
      let data: { code?: number; error?: string } | undefined
      try {
        data = (await fetch({
          url: API_COLLECTION_ACTION(subjectId),
          method: 'POST',
          data: {
            status,
            tags,
            comment,
            rating,
            privacy
          },
          noConsole
        })) as { code?: number; error?: string } | undefined
      } catch (error) {
        logger.error('Collection', 'doUpdateCollection', error)

        // 请求被本地拦截, 确认未送达服务端
        if ((error as Error)?.message === 'denied') return resolve('failed')

        // 已发出但结果未知 (断网 / 超时 / 响应异常), 回查真实状态确认
        return resolve(await this.verifyCollection(subjectId, status, before))
      }

      // @todo 20220216 以下旧 API 不再响应敏感条目, 暂时使用请求网页代替
      if (data?.code === 404) {
        const interest = MODEL_COLLECTION_STATUS.getTitle<CollectionStatusValue>(status)
        const failCallback = () => {
          // 「暂不再提示」仅抑制该解释性 confirm, 失败判定与弹窗层轻提示不受影响
          if (!this.showFailNotice) return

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

        // 网页兜底依赖 xhr readyState 收尾且无超时, 连接停滞时按结果未确认收尾
        const fallbackTimeout = setTimeout(() => resolve('unknown'), 15000)

        xhr(
          {
            url: HTML_ACTION_SUBJECT_INTEREST_UPDATE(subjectId, userStore.formhash),
            data: {
              referer: 'subject',
              interest,
              rating,
              tags,
              comment,
              privacy,
              update: '保存'
            }
          },
          async () => {
            clearTimeout(fallbackTimeout)

            // 兜底已返回 200, 回查只需排除「未生效」;
            // 回查非成功时解释原因 (登录过期 / 受限条目对当前账号不可见)
            const result = await this.verifyCollection(subjectId, status)
            if (result !== 'success') failCallback()
            resolve(result)
          },
          () => {
            clearTimeout(fallbackTimeout)
            failCallback()
            return resolve('failed')
          }
        )
        // 网页兜底完成前不 resolve (15s 超时兜底)
        return
      }

      // 接口明确返回错误 (如授权失效)
      if (data?.error) {
        return resolve('failed')
      }

      return resolve('success')
    })
  }

  /**
   * 回查条目收藏状态 (v0 单条查询: 最快且支持受限条目)
   *  - v0 的 type 是数字 title ('1'~'5'), 与提交状态 value 需经 getTitle 换算
   *  - 传入提交前状态时, 前后一致则回查无法区分本次是否生效, 直接判 unknown
   *  - 首次不一致时等待后复查一次, 覆盖服务端写入延迟
   */
  private verifyCollection = async (
    subjectId: SubjectId,
    status?: UpdateCollectionStatus,
    before?: CollectionStatus | ''
  ): Promise<CollectionUpdateResult> => {
    const toTitle = (value?: UpdateCollectionStatus) =>
      String(MODEL_COLLECTION_STATUS.getTitle<CollectionStatusValue>(value) || '')

    const expected = toTitle(status)
    if (!expected || expected === toTitle(before)) return 'unknown'

    const readType = async (): Promise<string | null> => {
      const collection = await fetchCollectionSingleV0(userStore.myId, subjectId)
      return collection ? String(collection.type ?? '') : null
    }

    const first = await readType()
    if (first === null) return 'unknown'
    if (first === expected) return 'success'

    await sleep(600)
    const second = await readType()
    if (second === null) return 'unknown'
    return second === expected ? 'success' : 'failed'
  }

  /** 更新书籍章节 */
  doUpdateBookEp = (args: { subjectId: SubjectId; chap?: string; vol?: string }) => {
    const { subjectId, chap, vol } = args || {}
    return fetch({
      url: API_SUBJECT_UPDATE_WATCHED(subjectId),
      method: 'POST',
      data: {
        watched_eps: chap,
        watched_vols: vol
      }
    })
  }

  /** 输入框更新章节进度 */
  doUpdateSubjectEp = (
    args: {
      subjectId: SubjectId
      watchedEps?: string | number
      watchedVols?: string | number
      noConsole?: boolean
    },
    success?: () => void
  ) => {
    const { subjectId, watchedEps, watchedVols, noConsole = false } = args || {}
    const query: Record<string, string | number | boolean> = {
      referer: 'subject',
      submit: '更新',
      watchedeps: watchedEps
    }
    if (watchedVols) query.watched_vols = watchedVols

    return xhr(
      {
        url: HTML_ACTION_SUBJECT_SET_WATCHED(subjectId),
        data: query,
        noConsole
      },
      success
    )
  }
}
