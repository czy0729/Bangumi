/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:33:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-26 23:04:25
 */
import {
  collectionStore,
  monoStore,
  subjectStore,
  systemStore,
  usersStore,
  userStore
} from '@stores'
import { getTimestamp, postTask, queue, titleCase } from '@utils'
import { logger } from '@utils/dev'
import { xhrCustom } from '@utils/fetch'
import { CDN_EPS, CDN_REC, H1, SITES } from '@constants'
import Extend from './fetch/extend'

import type { Sites, UserId } from '@types'
import type { EpsData, RecData, RecDataItem } from '../types'

/** 条目核心数据请求 */
export default class Fetch extends Extend {
  /** 是否已更新过追踪用户的用户信息 */
  private _fetchTrackUsersInfo = false

  /** 条目信息 */
  fetchSubject = async () => {
    if (
      this.subject._responseGroup !== 'large' &&
      (await this.throttle.cooling('subject', this.subjectId))
    ) {
      return this.subject
    }

    const startedAt = getTimestamp()
    const data = await subjectStore.fetchSubject(this.subjectId)
    if (Number(this.subject._loaded || 0) >= startedAt) {
      await this.throttle.mark('subject', this.subjectId)
    }
    return data
  }

  /** 网页的条目信息 (书籍只有网页端有数据源, 需要初始值) */
  fetchSubjectFromHTML = async (refresh: boolean = false, autoPrevent: boolean = true) => {
    const entry = this.entry
    if (!refresh && (await this.throttle.cooling('html', this.subjectId))) return false
    if (entry !== this.entry) return false

    const startedAt = getTimestamp()
    const data = await subjectStore.fetchSubjectFromHTML(this.subjectId, autoPrevent)
    if (Number(data?._loaded || 0) >= startedAt) {
      await this.throttle.mark('html', this.subjectId)
      if (entry !== this.entry) return data
      const { watchedEps, book } = data
      this.setState({
        watchedEps: watchedEps ?? '',
        chap: book?.chap ?? '',
        vol: book?.vol ?? ''
      })
    }
    return data
  }

  /** 用户每集收看进度 */
  fetchCollection = () => {
    return collectionStore.fetchCollection(this.subjectId)
  }

  /** 更新进度后刷新收藏状态与用户收视进度 (固定组合) */
  refreshProgress = () => {
    userStore.fetchCollectionSingle(this.subjectId)
    return userStore.fetchUserProgress(this.subjectId)
  }

  protected commentsRevision = 0
  protected commentsActive = false
  protected commentsQueue: {
    resolve: (value: Awaited<ReturnType<typeof subjectStore.fetchSubjectComments>>) => void
    start: () => void
  }[] = []
  protected commentsRequests = new Map<
    string,
    ReturnType<typeof subjectStore.fetchSubjectComments>
  >()

  /** 条目留言, 同 key 复用且不同 key 按序执行, 避免旧响应覆盖新结果 */
  fetchSubjectComments = (refresh = false, reverse = false) => {
    const entry = this.entry
    const { subjectId } = this
    const { filterStatus, filterVersion } = this.state
    const { pagination, _reverse } = subjectStore.subjectComments(subjectId)
    const direction = reverse || (!refresh && _reverse)
    const page = refresh ? 'refresh' : pagination.page
    const key = [subjectId, filterStatus, filterVersion, direction, page].join(':')
    const existing = this.commentsRequests.get(key)
    if (existing) return existing

    let revision = 0
    const run = () => {
      revision = ++this.commentsRevision
      return subjectStore.fetchSubjectComments(
        { subjectId, interest_type: filterStatus, version: filterVersion },
        refresh,
        reverse
      )
    }
    let pending: ReturnType<typeof run>
    if (this.commentsActive) {
      let resolve!: (value: Awaited<ReturnType<typeof run>>) => void
      let start!: () => void
      pending = new Promise<Awaited<ReturnType<typeof run>>>((done, fail) => {
        resolve = done
        start = () => {
          run().then(done, fail)
        }
      })
      this.commentsQueue.push({ resolve, start })
    } else {
      this.commentsActive = true
      pending = run()
    }

    const promise = pending
      .then(data => {
        if (revision === this.commentsRevision) this.updateCommentsThirdParty()
        return data
      })
      .finally(() => {
        if (entry !== this.entry) return
        if (this.commentsRequests.get(key) === promise) this.commentsRequests.delete(key)
        const next = this.commentsQueue.shift()
        if (next) next.start()
        else this.commentsActive = false
      })
    this.commentsRequests.set(key, promise)
    return promise
  }

  /** 只补拉尚未加载的吐槽 */
  ensureComments = () => {
    if (
      !this.state.focused ||
      !this.showComment[0] ||
      this.commentsRequests.size ||
      subjectStore.subjectComments(this.subjectId)._loaded
    ) {
      return
    }

    void this.fetchSubjectComments(true).catch(() => false)
  }

  /** 更新追踪特定用户的用户信息 */
  fetchTrackUsersInfo = async (userIds: UserId[]) => {
    if (this._fetchTrackUsersInfo || !userIds.length) return false

    await usersStore.init('usersInfo')

    for (let i = 0; i < userIds.length; i += 1) {
      const userId = userIds[i]
      const users = usersStore.usersInfo(userId)
      if (!users._loaded) {
        const data = await usersStore.fetchUsers(userId)
        if (data.userId) {
          usersStore.updateUsersInfo({
            avatar: data.avatar,
            userId: data.userId,
            userName: data.userName
          })
        }
      }
    }

    this._fetchTrackUsersInfo = true
  }

  /** 追踪 */
  fetchTrackComments = async () => {
    if (!this.subjectTypeValue) return false

    const userIds = systemStore.setting[`comment${titleCase(this.subjectTypeValue)}`]
    if (!userIds?.length) return false

    const fetchs: (() => void)[] = []
    const now = getTimestamp()
    userIds.forEach(userId => {
      const collection = collectionStore.usersSubjectCollection(userId, this.subjectId)
      if (!collection._loaded || now - Number(collection._loaded) >= H1) {
        fetchs.push(() => collectionStore.fetchUsersCollection(userId, this.subjectId))
      }
    })

    postTask(() => {
      this.fetchTrackUsersInfo(userIds)
    }, 0)

    return queue(fetchs, 1)
  }

  /** 获取单集播放源 */
  fetchEpsData = async () => {
    if (
      !systemStore.setting.showLegalSource ||
      this.type !== '动画' ||
      this.nsfw ||
      (await this.throttle.cooling('epsData', this.subjectId))
    ) {
      return false
    }

    const epsData = {
      _loaded: getTimestamp()
    } as EpsData

    try {
      const { _response } = await xhrCustom({
        url: CDN_EPS(this.subjectId)
      })

      SITES.forEach(item => (epsData[item] = {}))
      const { eps } = JSON.parse(_response) as {
        eps: {
          sites: {
            site: Sites
            url: string
          }[]
        }[]
      }
      eps.forEach((item, index) => {
        item.sites.forEach(i => {
          if (SITES.includes(i.site)) epsData[i.site][index] = i.url
        })
      })
    } catch (error) {
      // 404 表示条目无播放源, 按空结果落盘; 其余网络错误保留豁免以便自愈
      if (!(error instanceof Error && error.message === '404')) {
        logger.error(this.namespace, 'fetchEpsData', error)
        return false
      }
    }

    await this.throttle.mark('epsData', this.subjectId)

    this.setState({
      epsData
    })
    this.save()
  }

  /** 获取推荐源 */
  fetchRec = async () => {
    if (
      (this.nsfw && userStore.isExtremeLimit) ||
      (await this.throttle.cooling('rec', this.subjectId))
    ) {
      return false
    }

    const now = getTimestamp()
    const recData: RecData = {
      data: [],
      _loaded: now
    }

    try {
      const { _response } = await xhrCustom({
        url: CDN_REC(this.subjectId)
      })

      const data = JSON.parse(_response) as RecDataItem[]
      if (Array.isArray(data) && data.length) recData.data = data
    } catch (error) {
      // 404 表示条目无推荐数据, 按空结果标记; 其余网络错误保留豁免以便自愈
      if (!(error instanceof Error && error.message === '404')) {
        logger.error(this.namespace, 'fetchRec', error)
        return false
      }
    }

    await this.throttle.mark('rec', this.subjectId)

    this.setState({
      recData
    })
    this.save()
  }

  /** 制作人员数据 */
  fetchPersons = () => {
    return monoStore.fetchPersons(this.subjectId)
  }
}
