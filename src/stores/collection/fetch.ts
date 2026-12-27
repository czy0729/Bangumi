/*
 * @Author: czy0729
 * @Date: 2023-04-24 03:01:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { getTimestamp, info, queue, sleep } from '@utils'
import { fetchHTML } from '@utils/fetch'
import { fetchCollectionSingleV0, request } from '@utils/fetch.v0'
import { heatmap } from '@utils/kv'
import {
  API_COLLECTION,
  API_USERS_SUBJECT_COLLECTION,
  COLLECTION_STATUS,
  H,
  H12,
  HTML_USER_COLLECTIONS,
  MODEL_SUBJECT_TYPE,
  WEB
} from '@constants'
import userStore from '../user'
import { cheerioUserCollections, cheerioUserCollectionsTags, isCollection } from './common'
import Computed from './computed'
import { DEFAULT_COLLECTION_STATUS, DEFAULT_ORDER, DEFAULT_SUBJECT_TYPE } from './init'

import type {
  CollectionStatusCn,
  ResponseApi,
  SubjectId,
  SubjectType,
  SubjectTypeCn,
  SubjectTypeValue,
  UserId,
  V0UserSubjectCollection
} from '@types'
import type {
  Collection,
  CollectionStatusLastFetchMS,
  FetchUserCollectionsArgs,
  MosaicTile,
  UserCollectionStatus
} from './types'

export default class Fetch extends Computed {
  /** 只本地化自己的收藏概览 */
  saveUserCollections = (forMilestone: boolean = false) => {
    const STATE_KEY = forMilestone ? 'userCollectionsForMilestone' : 'userCollections'
    const data = this.state[STATE_KEY]
    const temp = {}

    Object.keys(data).forEach(key => {
      if (
        key.startsWith(`${userStore.userInfo.username}|`) ||
        key.startsWith(`${userStore.myUserId}|`)
      ) {
        temp[key] = data[key]
      }
    })
    this.save(STATE_KEY, temp)
  }

  /** 只本地化自己的收藏概览的看过的标签 */
  saveUserCollectionsTags = (forMilestone: boolean = false) => {
    const STATE_KEY = forMilestone ? 'userCollectionsTagsForMilestone' : 'userCollectionsTags'
    const data = this.state[STATE_KEY]
    const temp = {}

    Object.keys(data).forEach(key => {
      if (
        key.startsWith(`${userStore.userInfo.username}|`) ||
        key.startsWith(`${userStore.myUserId}|`)
      ) {
        temp[key] = data[key]
      }
    })
    this.save(STATE_KEY, temp)
  }

  private collectionRequests = new Map<string, symbol>()

  protected invalidateCollection(subjectId: SubjectId) {
    this.collectionRequests.delete(String(subjectId))
  }

  /** 获取指定条目收藏信息 */
  fetchCollection = async (subjectId: SubjectId): Promise<ResponseApi<Collection>> => {
    const key = String(subjectId)
    const token = Symbol()
    this.collectionRequests.set(key, token)
    const userId = userStore.myUserId
    const accessToken = userStore.accessToken?.access_token
    try {
      const data = (await this.fetch({
        url: API_COLLECTION(subjectId),
        info: '条目收藏信息'
      })) as ResponseApi<Collection>
      if (
        this.collectionRequests.get(key) !== token ||
        userId !== userStore.myUserId ||
        accessToken !== userStore.accessToken?.access_token ||
        (data?.user?.id != null && String(data.user.id) !== String(userId))
      ) {
        return { error: 'Stale collection response' } as ResponseApi<Collection>
      }
      if (typeof data?.error === 'string' && data.error) return data
      const code = data?.code
      if (!isCollection(data)) {
        return { code, error: 'Invalid collection response' } as ResponseApi<Collection>
      }

      this.setState({ collection: { [subjectId]: data } })
      this.save('collection')
      return data
    } finally {
      if (this.collectionRequests.get(key) === token) this.invalidateCollection(subjectId)
    }
  }

  /** 用户收藏概览 */
  fetchUserCollections = async (
    {
      userId = userStore.myUserId,
      subjectType = DEFAULT_SUBJECT_TYPE,
      type = DEFAULT_COLLECTION_STATUS,
      order = DEFAULT_ORDER,
      tag = '',
      forMilestone = false,
      reverse = false,
      staged = false
    }: FetchUserCollectionsArgs = {},
    refreshOrPage: boolean | number = true,
    maxPage?: number
  ) => {
    const STATE_KEY = forMilestone ? 'userCollectionsForMilestone' : 'userCollections'
    const ITEM_ARGS = [userId, subjectType, type, forMilestone ? '' : tag] as const
    const ITEM_KEY = this.userCollectionsKey(...ITEM_ARGS)
    const current = () =>
      forMilestone
        ? this.userCollectionsForMilestone(userId, subjectType, type)
        : this.userCollections(...ITEM_ARGS)
    const failed = () => ({ ...current(), _ok: false })
    const account = userStore.myUserId

    try {
      const data = current()
      const { list, pagination } = data
      const refresh = refreshOrPage !== false
      if (
        !refresh &&
        (pagination.page >= pagination.pageTotal || (maxPage && pagination.page >= maxPage))
      )
        return failed()

      const fetchPage = (page: number) =>
        fetchHTML({
          url: HTML_USER_COLLECTIONS(userId, subjectType, type, order, tag, page)
        })
      let firstHtml = ''
      let firstPage: ReturnType<typeof cheerioUserCollections> | null = null
      let page: number
      if (typeof refreshOrPage === 'number') {
        page = refreshOrPage
      } else if (reverse && refresh) {
        firstHtml = await fetchPage(1)
        firstPage = cheerioUserCollections(firstHtml)
        if (!firstPage._ok || firstPage.pagination.page !== 1) return failed()
        page = firstPage.pagination.pageTotal
      } else if (reverse) {
        page = pagination.pageTotal - pagination.page
      } else {
        page = refresh ? 1 : pagination.page + 1
      }
      const html = page === 1 && firstPage ? firstHtml : await fetchPage(page)
      const next = page === 1 && firstPage ? firstPage : cheerioUserCollections(html)
      const { pageTotal } = next.pagination
      if (
        !next._ok ||
        next.pagination.page !== page ||
        (!refresh && (pageTotal !== pagination.pageTotal || !next.list.length)) ||
        (firstPage && firstPage.pagination.pageTotal !== pageTotal)
      )
        return failed()

      const pageList = reverse ? [...next.list].reverse() : next.list
      const newList = refresh ? [...pageList] : [...list, ...pageList]
      let displayPage = reverse ? (refresh ? 1 : pagination.page + 1) : page

      // 倒序首屏不足一页时补取前一页, 两页均完整才提交
      if (reverse && refresh && next.list.length < 24 && page > 1) {
        const extra =
          page === 2 && firstPage ? firstPage : cheerioUserCollections(await fetchPage(page - 1))
        if (
          !extra._ok ||
          extra.pagination.page !== page - 1 ||
          extra.pagination.pageTotal !== pageTotal
        )
          return failed()
        newList.push(...[...extra.list].reverse())
        displayPage += 1
      }

      if (
        userStore.myUserId !== account ||
        (!refresh && data !== current()) ||
        new Set(newList.map(item => String(item.id))).size !== newList.length
      )
        return failed()

      const result = {
        list: newList,
        pagination: { page: displayPage, pageTotal },
        _loaded: getTimestamp()
      }
      if (!staged) {
        this.setState({ [STATE_KEY]: { [ITEM_KEY]: result } })

        // 只本地化自己的收藏
        if (WEB || userId === userStore.userInfo.username || userId === userStore.myUserId) {
          this.saveUserCollections(forMilestone)
        }
      }

      if ((!tag || forMilestone) && (refreshOrPage === true || refreshOrPage === 1)) {
        const tags = cheerioUserCollectionsTags(firstHtml || html)
        if (tags?.length) {
          const STATE_KEY_TAGS = forMilestone
            ? 'userCollectionsTagsForMilestone'
            : 'userCollectionsTags'
          this.setState({
            [STATE_KEY_TAGS]: {
              [ITEM_KEY]: tags
            }
          })
          if (userId === userStore.myUserId) this.saveUserCollectionsTags(forMilestone)
        }
      }
      return { ...(staged ? result : current()), _ok: true }
    } catch (error) {
      this.error('fetchUserCollections', error)
      return failed()
    }
  }

  /** @deprecated 排队获取自己的所有动画收藏列表记录 (每种最多取 10 页 240 条数据) */
  fetchUserCollectionsQueue = async (
    refresh?: boolean,
    typeCn: SubjectTypeCn = '动画',
    showLoading?: boolean
  ) => {
    try {
      if (!userStore.isWebLogin) return false

      const { username } = userStore.usersInfo(userStore.myUserId)
      const userId = username || userStore.myUserId
      if (!userId) return false

      const subjectType = MODEL_SUBJECT_TYPE.getLabel<SubjectTypeValue>(typeCn) as SubjectType
      const now = getTimestamp()
      for (const item of COLLECTION_STATUS) {
        const { _loaded } = this.userCollections(userId, subjectType, item.value)
        if (refresh || !_loaded || now - Number(_loaded) > H) {
          if (showLoading) info(`[${item.value}] 用户收藏`)
          await this.fetchUserCollections(
            {
              userId,
              subjectType,
              type: item.value
            },
            true
          )
          await sleep()
        }
      }

      const data: UserCollectionStatus = {}
      for (const item of COLLECTION_STATUS) {
        const data = this.userCollections(userId, subjectType, item.value)
        const { pagination } = data
        const { page, pageTotal } = pagination

        // 已加载不足10页时补齐到最后一页; 不限制总页数, 否则第10页之后的条目没有收藏标记
        if (page < pageTotal && page < 10) {
          for (let i = page - 1; i < pageTotal; i += 1) {
            if (showLoading) info(`[${item.value}]: 页码${i + 1}`)
            await this.fetchUserCollections(
              {
                userId,
                subjectType,
                type: item.value
              },
              false
            )
            await sleep()
          }
        }

        this.userCollections(userId, subjectType, item.value).list.forEach(i => {
          if (typeCn === '游戏') {
            data[i.id] = item.label.replace('看', '玩') as CollectionStatusCn
          } else if (typeCn === '音乐') {
            data[i.id] = item.label.replace('看', '听') as CollectionStatusCn
          } else {
            data[i.id] = item.label
          }
        })
      }

      this.setState({
        userCollectionsMap: data,
        collectionStatus: data
      })
      this.save('userCollectionsMap')
      this.save('collectionStatus')
      return true
    } catch (error) {
      return false
    }
  }

  /** 瓷砖进度数据, 拉取的是时间胶囊类型 */
  fetchMosaicTile = async (userId: UserId = userStore.myId) => {
    const STATE_KEY = 'mosaicTile'
    const username = userId || userStore.myId

    try {
      const result = await heatmap(username)
      if (result) {
        const data: MosaicTile = {}
        result.forEach(item => {
          data[item.date] = item.count
        })

        this.setState({
          [STATE_KEY]: data
        })
        this.save(STATE_KEY)
      }
    } catch (error) {
      this.error('fetchMosaicTile', error)
    }

    return this[STATE_KEY]
  }

  /**
   * 全局管理单独条目的收藏状态
   *  - [1] 需要登录
   *  - [2] subjectIds 长度 = 1 时, 都会请求
   *  - [3] subjectIds 长度 > 1 时, 当前有记录为 [看过 | 搁置 | 抛弃] 时不重新请求
   *  - [4] 批量请求时, 若条件通过, 条目重请求依然有 12 小时的间隔
   *  - [5] 允许提前终止
   * */
  fetchCollectionStatusQueue = async (
    subjectIds: SubjectId[] = [],

    /** 可用于提前终止批量请求 */
    shouldContinue: () => boolean = () => true
  ) => {
    const STATE_KEY_COLLECTION_STATUS = 'collectionStatus'
    const STATE_KEY_LAST_FETCH_MS = '_collectionStatusLastFetchMS'
    const userCollectionStatus: UserCollectionStatus = {}

    try {
      // 初始化状态
      await this.init(STATE_KEY_COLLECTION_STATUS)
      await this.init(STATE_KEY_LAST_FETCH_MS)

      const isWeb = WEB && !userStore.accessToken.access_token
      const isMobile = !WEB && !userStore.isLogin

      // [1] 未登录或者 subjectIds 为空, 直接返回
      if (isWeb || isMobile || !subjectIds.length) {
        return userCollectionStatus
      }

      const now = getTimestamp()
      const lastFetchMS: CollectionStatusLastFetchMS = {}
      const userId = userStore.myId
      const accessToken = userStore.accessToken?.access_token
      const isCurrent = () =>
        userId === userStore.myId && accessToken === userStore.accessToken?.access_token

      const fetchs: (() => unknown)[] = []
      const logSubjectIds: SubjectId[] = []
      let logged = false

      subjectIds.forEach(subjectId => {
        // [5]
        if (!shouldContinue()) {
          if (!logged) {
            this.warn('fetchCollectionStatusQueue', 'cancel')
            logged = true
          }
          return
        }

        if (
          // [2]
          subjectIds.length === 1 ||
          // [3]
          (!['看过', '搁置', '抛弃'].includes(this.collect(subjectId)) &&
            // [4]
            now - this._collectionStatusLastFetchMS(subjectId) >= H12)
        ) {
          fetchs.push(async () => {
            // [5]
            if (!shouldContinue()) {
              if (!logged) {
                this.warn('fetchCollectionStatusQueue', 'cancel')
                logged = true
              }
              return
            }

            if (!isCurrent()) return
            const collection = await fetchCollectionSingleV0(userId, subjectId)
            if (!collection || String(collection.subject_id) !== String(subjectId)) return
            const status = COLLECTION_STATUS.find(item => item.title === String(collection.type))
            if (!status) return
            userCollectionStatus[subjectId] = status.label
            lastFetchMS[subjectId] = getTimestamp()
          })
          logSubjectIds.push(subjectId)
        }
      })

      if (logSubjectIds.length) this.log('fetchCollectionStatusQueue', logSubjectIds)
      await queue(fetchs, 2)

      if (!isCurrent() || !Object.keys(lastFetchMS).length) return {}

      this.setState({
        [STATE_KEY_COLLECTION_STATUS]: userCollectionStatus,
        [STATE_KEY_LAST_FETCH_MS]: lastFetchMS
      })
      this.save(STATE_KEY_COLLECTION_STATUS)
      this.save(STATE_KEY_LAST_FETCH_MS)
    } catch (error) {
      this.error('fetchCollectionStatusQueue', error)
    }

    return userCollectionStatus
  }

  /** v0 api: 获取对应用户的收藏 */
  fetchUsersCollection = async (username: UserId, subjectId: SubjectId) => {
    try {
      const data = await request<V0UserSubjectCollection>(
        API_USERS_SUBJECT_COLLECTION(username, subjectId),
        null,
        {
          auth: false
        }
      )
      if (data?.updated_at) {
        const STATE_KEY = 'usersSubjectCollection'
        const ITEM_KEY = `${username}|${subjectId}` as const

        const item = {
          rate: data?.rate || 0,
          comment: data?.comment || '',
          type: String(data?.type || ''),
          update_at: data?.updated_at || '',
          _loaded: getTimestamp()
        }
        this.setState({
          [STATE_KEY]: {
            [ITEM_KEY]: item
          }
        })
        this.save(STATE_KEY)
        return item
      }
    } catch {}

    return false
  }
}
