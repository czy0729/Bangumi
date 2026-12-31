/*
 * @Author: czy0729
 * @Date: 2019-03-22 08:49:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 *
 * 条目页面状态机: 初始化、分区请求与退出拦截
 */
import { HEADER_TRANSITION_HEIGHT } from '@components/header-v2/utils'
import { _, collectionStore, rakuenStore, subjectStore, userStore } from '@stores'
import { getTimestamp } from '@utils'
import { getBucketId } from '@utils/bucket'
import { queue } from '@utils/fetch'
import { SHARE_MODE, WEB } from '@constants'
import { THROTTLE } from '../throttle'
import Action from './action'
import { EXCLUDE_STATE, RESET_STATE } from './ds'

import type { ApiSubjectResponse } from '@stores/subject/types'
import type { STATE } from './ds'

/** 条目页面状态机 */
export default class ScreenSubject extends Action {
  private round = 0
  private refreshing?: Promise<boolean>

  /** 初始化 */
  init = async (onReady?: () => void): Promise<boolean> => {
    const entry = ++this.entry
    const now = getTimestamp()
    let loadedTime = now

    try {
      // 板块布局覆盖与页面缓存并行读回, 避免覆盖值晚于首帧到达造成闪跳
      // (storage 读取失败走外层 catch 静默降级: 本会话无覆盖、无重置过滤, 下次进入恢复)
      const [storageData] = await Promise.all([
        this.getStorageOnce<typeof STATE, typeof EXCLUDE_STATE>(this.namespace),
        subjectStore.init(`layout${getBucketId(this.subjectId)}`),
        subjectStore.init('layoutResetAt')
      ])
      if (entry !== this.entry) return false
      const currentLoaded = Number(
        this.state._loaded || (storageData as { _loaded?: unknown })?._loaded || 0
      )
      const isLoadedFresh = !!currentLoaded && now - currentLoaded < THROTTLE.init.ttl
      const needRefresh = !isLoadedFresh || !(await this.throttle.cooling('init'))
      if (entry !== this.entry) return false
      loadedTime = needRefresh ? now : currentLoaded
      if (needRefresh) await this.throttle.mark('init')
      if (entry !== this.entry) return false
      this.setState({
        ...storageData,
        ...EXCLUDE_STATE,
        fixed: this.onScrollY > HEADER_TRANSITION_HEIGHT,
        focused: true,
        _loaded: loadedTime
      })

      // 章节格子标记: 读回本地映射后按冷却增量同步
      void rakuenStore.syncEpReplied().catch(() => false)
      void this.fetchSubjectFromOSS().catch(() => false)
      if (needRefresh) {
        void collectionStore
          .fetchCollectionStatusQueue([this.subjectId], () => entry === this.entry)
          .catch(() => false)
        this.onHeaderRefresh()
      }
    } catch {
      if (entry !== this.entry) return false
      this.setState({
        ...EXCLUDE_STATE,
        fixed: this.onScrollY > HEADER_TRANSITION_HEIGHT,
        focused: true,
        _loaded: loadedTime
      })
    }

    onReady?.()
    await this.refreshing
    return entry === this.entry
  }

  /** 顶部刷新只等待条目 API 和 HTML */
  onHeaderRefresh = () => {
    if (!this.state.focused) return Promise.resolve(false)
    if (this.refreshing) return this.refreshing

    const round = ++this.round
    this.onHalfScreen = undefined
    this.crossedHalf = this.onScrollY >= _.window.height / 2
    this.refreshing = this.refreshCore(round)
      .catch(() => false)
      .finally(() => {
        if (this.round === round) this.refreshing = undefined
      })
    return this.refreshing
  }

  private async refreshCore(round: number) {
    const entry = this.entry
    const revision = this.commentsRevision
    const active = () => entry === this.entry && this.state.focused
    const current = () => active() && round === this.round

    if (!SHARE_MODE) {
      void queue<unknown>(
        [
          () => active() && this.fetchCollection(),
          () =>
            active() &&
            userStore[userStore.isStorybookLogin ? 'fetchUserProgressV0' : 'fetchUserProgress'](
              this.subjectId
            )
        ],
        1
      ).catch(() => false)
    }

    this.log('fetchSubject')
    const data = (await this.fetchSubject()) as ApiSubjectResponse
    if (!current()) return false

    const html = this.fetchSubjectFromHTML()
    const thirdParty = this.fetchThirdParty(data).catch(() => false)
    await html
    if (!current()) return false

    void thirdParty
      .then(() => {
        if (!current()) return
        this._timers.after(
          0,
          () => {
            if (!current()) return
            void queue<unknown>([
              () => current() && this.fetchSnapshot(),
              () => current() && this.fetchGameDuration()
            ]).catch(() => false)
          },
          'snapshot'
        )

        const start = () => {
          this.onHalfScreen = undefined
          this.fetchExtensions(data, current, revision)
        }
        if (this.crossedHalf) start()
        else this.onHalfScreen = start
      })
      .catch(() => false)
    return true
  }

  /** 扩展请求出队时再次校验当前轮次 */
  private fetchExtensions(data: ApiSubjectResponse, current: () => boolean, revision: number) {
    const tasks: (() => unknown)[] = [
      () => this.fetchAnitabi(),
      () => this.fetchRec(),
      () => WEB && this.fetchCommentsFromOSS(),
      () => this.fetchTrackComments(),
      () =>
        revision === this.commentsRevision &&
        !this.commentsRequests.size &&
        this.fetchSubjectComments(true),
      () => this.fetchVIB(),
      () => this.fetchFriendsRating(),
      () => this.fetchEpsData(),
      () => this.fetchPicTotal(),
      // 旧 API 最多返回 1000 章节
      () => this.subject.eps?.length >= 1000 && subjectStore.fetchSubjectEpV2(this.subjectId),
      () => data?.code === 404 && this.fetchPersons(),
      () => !!data?.v0 && rakuenStore.fetchReviews(this.subjectId, true),
      () => !!data?.v0 && rakuenStore.fetchBoard(this.subjectId)
    ]
    void queue<unknown>(tasks.map(task => () => current() && task()), 2).catch(() => false)
  }

  /** 销毁页面 */
  unmount = () => {
    this.entry++
    this.round++
    this.refreshing = undefined
    this.onHalfScreen = undefined
    this.onScrollY = 0
    this.crossedHalf = false
    this.commentsRevision++
    this.commentsActive = false
    this.commentsQueue.forEach(item => {
      item.resolve({} as Awaited<ReturnType<typeof subjectStore.fetchSubjectComments>>)
    })
    this.commentsQueue = []
    this.commentsRequests.clear()
    this._timers.clear()

    this.setState({
      ...RESET_STATE
    })
  }
}
