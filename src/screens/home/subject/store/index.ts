/*
 * @Author: czy0729
 * @Date: 2019-03-22 08:49:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-26 23:53:50
 *
 * 条目页面状态机: 初始化、分区请求与退出拦截
 */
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
  /** 等待滚动到阈值中的清理回调 (卸载时解除等待) */
  private _waitScrollCleanups = new Set<() => void>()

  /** 初始化 */
  init = async (): Promise<boolean> => {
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
      const currentLoaded = Number(
        this.state._loaded || (storageData as { _loaded?: unknown })?._loaded || 0
      )
      const isLoadedFresh = !!currentLoaded && now - currentLoaded < THROTTLE.init.ttl
      const needRefresh = !isLoadedFresh || !(await this.throttle.cooling('init'))
      loadedTime = needRefresh ? now : currentLoaded
      if (needRefresh) await this.throttle.mark('init')
      this.setState({
        ...storageData,
        ...EXCLUDE_STATE,
        focused: true,
        _loaded: loadedTime
      })

      // 章节格子标记: 读回本地映射后按冷却增量同步
      void rakuenStore.syncEpReplied()

      // 请求条目快照
      this.fetchSubjectFromOSS()
      if (!needRefresh) return true

      await queue<unknown>([
        // 手动刷新全局条目收藏状态
        () => collectionStore.fetchCollectionStatusQueue([this.subjectId]),
        () => this.onHeaderRefresh()
      ])
      return true
    } catch {
      this.setState({
        ...EXCLUDE_STATE,
        focused: true,
        _loaded: loadedTime
      })
      return true
    }
  }

  /** 访问快照, 加速未缓存条目首屏数据渲染 */
  onHeaderRefresh = async () => {
    /** ==================== 收藏核心数据 ==================== */
    queue<unknown>(
      [
        () => this.withFocus(() => this.fetchCollection(), 'fetchCollection', !SHARE_MODE),
        () =>
          this.withFocus(
            () =>
              userStore[userStore.isStorybookLogin ? 'fetchUserProgressV0' : 'fetchUserProgress'](
                this.subjectId
              ),
            'fetchUserProgress',
            !SHARE_MODE
          )
      ],
      1
    )
    if (!this.state.focused) return

    /** ==================== 条目核心数据 ==================== */
    this.log('fetchSubject')
    const data = (await this.fetchSubject()) as ApiSubjectResponse

    /** ==================== 条目次要数据 ==================== */
    await queue<unknown>(
      [
        () => this.withFocus(() => this.fetchSubjectFromHTML(), 'fetchSubjectFromHTML'),
        () => this.withFocus(() => this.fetchThirdParty(data), 'fetchThirdParty')
      ],
      2
    )

    /** ==================== 非必要扩展数据 ==================== */
    setTimeout(() => {
      queue<unknown>(
        [
          () => this.withFocus(() => this.fetchSnapshot(), 'fetchSnapshot'),
          () => this.withFocus(() => this.fetchGameDuration(), 'fetchGameDuration')
        ],
        2
      )
    }, 0)

    await this.waitUntilScrolled()
    if (!this.state.focused) return true

    queue<unknown>(
      [
        () => this.withFocus(() => this.fetchAnitabi(), 'fetchAnitabi'),
        () => this.withFocus(() => this.fetchRec(), 'fetchRec'),
        () =>
          this.withFocus(
            // 网页端走的反代, 很容易请求挂起, 需要第一时间回去云端缓存数据
            () => this.fetchCommentsFromOSS(),
            'fetchCommentsFromOSS',
            WEB
          ),
        () => this.withFocus(() => this.fetchTrackComments(), 'fetchTrackComments'),
        () => this.withFocus(() => this.fetchSubjectComments(true), 'fetchSubjectComments'),
        () => this.withFocus(() => this.fetchVIB(), 'fetchVIB'),
        () => this.withFocus(() => this.fetchFriendsRating(), 'fetchFriendsRating'),
        () => this.withFocus(() => this.fetchEpsData(), 'fetchEpsData'),
        () => this.withFocus(() => this.fetchPicTotal(), 'fetchPicTotal'),
        () =>
          this.withFocus(
            // 对集数大于 1000 的条目, 旧 API 并不会返回大于 1000 章节的信息, 暂时到新的 API 里取
            () => subjectStore.fetchSubjectEpV2(this.subjectId),
            'subjectStore.fetchSubjectEpV2',
            this.subject.eps?.length >= 1000
          ),
        () =>
          this.withFocus(
            // NSFW 条目不再返回数据, 旧接口 staff 也错乱, 主动请求网页的 staff 数据
            () => this.fetchPersons(),
            'fetchPersons',
            data?.code === 404
          ),
        () =>
          this.withFocus(
            // NSFW 条目不再返回数据, 需要从单独的对应子页面里面获取一页信息
            () => rakuenStore.fetchReviews(this.subjectId, true),
            'rakuenStore.fetchReviews',
            !!data?.v0
          ),
        () =>
          this.withFocus(
            // NSFW 条目不再返回数据, 需要从单独的对应子页面里面获取一页信息
            () => rakuenStore.fetchBoard(this.subjectId),
            'rakuenStore.fetchBoard',
            !!data?.v0
          )
      ],
      2
    )

    return true
  }

  /** 销毁页面 */
  unmount = () => {
    // 先解除等待滚动到阈值中的 Promise, 再清空定时器
    this._waitScrollCleanups.forEach(done => done())
    this._waitScrollCleanups.clear()
    this._timers.clear()

    // deferredCount 不在 RESET_STATE 内, 以免 init 的 EXCLUDE_STATE 把它冲回 0
    this.setState({
      ...RESET_STATE,
      deferredCount: 0
    })
  }

  /** 每个请求都判断 this.state.focused 判断用户在未请求完就退出页面需要尽快终止余下请求 */
  private withFocus<T>(fn: () => T, desc: string = '', extraCondition: boolean = true) {
    if (!this.state.focused) {
      this.warn('withFocus', 'cancel', `(${desc})`)
      return
    }

    if (!extraCondition) {
      this.warn('withFocus', 'extraCondition cancel', `(${desc})`)
      return
    }

    this.log(desc)
    return fn()
  }

  /** 等待页面滚动到阈值 */
  private waitUntilScrolled = () =>
    new Promise<void>(resolve => {
      if (!this.state.focused) return resolve()
      if (this.onScrollY >= _.window.height / 2) return resolve()

      this.warn('waitUntilScrolled', '...')

      let cancel: () => void = () => {}
      const done = () => {
        this._waitScrollCleanups.delete(done)
        cancel()
        resolve()
      }
      this._waitScrollCleanups.add(done)
      cancel = this._timers.every(800, () => {
        if (!this.state.focused || this.onScrollY >= _.window.height / 2) done()
      })
    })
}
