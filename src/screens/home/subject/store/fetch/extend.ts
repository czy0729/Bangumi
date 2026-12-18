/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:33:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-17 07:24:36
 */
import { monoStore, otaStore, subjectStore, systemStore, userStore } from '@stores'
import { getTimestamp, postTask, queue } from '@utils'
import { logger } from '@utils/dev'
import { xhrCustom } from '@utils/fetch'
import { get, update } from '@utils/kv'
import { API_ANITABI, D1, D7, WEB } from '@constants'
import Game from './game'

import type { Vib } from '@stores/subject/types'
import type { AnitabiData } from '../../types'

/** 其他扩展数据 (anitabi / VIB / 图集总数 / 好友动态) */
export default class Extend extends Game {
  /** 是否已获取过好友动态 */
  private _fetchFriendsRating = false

  /** 获取圣地巡游信息 */
  fetchAnitabi = async () => {
    const showAnitabi = this.layoutValue('showAnitabi')
    if (
      this.type !== '动画' ||
      this.nsfw ||
      showAnitabi === -1 ||
      !showAnitabi ||
      (await this.throttle.cooling('anitabi', this.subjectId))
    ) {
      return false
    }

    const now = getTimestamp()
    const snapshotId = `anitabi_${this.subjectId}` as const
    try {
      const snapshot = await get<AnitabiData>(snapshotId)
      const loadedAt = Number(snapshot?._loaded || 0)
      if (snapshot && loadedAt && getTimestamp() - loadedAt < D7) {
        this.setState({
          anitabi: {
            ...snapshot,
            _loaded: loadedAt
          }
        })
        await this.throttle.mark('anitabi', this.subjectId, loadedAt)
        return true
      }
    } catch {}

    let anitabi: Partial<AnitabiData> = {
      _loaded: now
    }
    try {
      if (!this.throttle.takeQuota('anitabi')) {
        logger.warn('fetchAnitabi', 'limit denied')
        return false
      }

      const { _response } = await xhrCustom({
        url: API_ANITABI(this.subjectId)
      })
      const data = (_response.length ? JSON.parse(_response) : {}) as AnitabiData
      if (data?.litePoints?.length) {
        anitabi = {
          ...data,
          _loaded: now
        }
      }
    } catch (error) {
      // 404 表示该条目无 anitabi 数据, 按空结果落盘; 其余网络错误保留豁免以便自愈
      if (!(error instanceof Error && error.message === '404')) {
        logger.error(this.namespace, 'fetchAnitabi', error)
        return false
      }
    }

    await this.throttle.mark('anitabi', this.subjectId)
    postTask(() => {
      update(snapshotId, anitabi)
    }, 0)
    this.setState({
      anitabi
    })
    this.save()

    return true
  }

  /**
   * VIB 等评分数据
   * @optimize 12h
   * */
  fetchVIB = async () => {
    if (
      systemStore.setting.hideScore ||
      this.layoutValue('showRating') !== true ||
      (await this.throttle.cooling('vib', this.subjectId))
    ) {
      return false
    }

    const snapshotId = `vib_${this.subjectId}`
    try {
      const snapshot = await get<Vib>(snapshotId)
      const loadedAt = Number(snapshot?._loaded || 0)
      if (snapshot && loadedAt && getTimestamp() - loadedAt < D1) {
        subjectStore.updateVIB(this.subjectId, snapshot)
        if (!snapshot.avg) {
          postTask(async () => {
            if (await subjectStore.fetchVIB(this.subjectId)) {
              await this.throttle.mark('vib', this.subjectId)
            }
          }, 0)
        }
        await this.throttle.mark('vib', this.subjectId, loadedAt)
        return true
      }
    } catch {}

    try {
      const loaded = await subjectStore.fetchVIB(this.subjectId)
      if (loaded) await this.throttle.mark('vib', this.subjectId)
      if (WEB) return true

      if (this.type === '动画') {
        if (!this.throttle.takeQuota('vib')) {
          logger.warn('fetchVIB', 'limit denied')
          return false
        }

        await subjectStore.fetchMAL(this.subjectId, this.jp || this.cn)
        await subjectStore.fetchAniDB(this.subjectId, this.jp || this.cn)
      }
      if (this.vib._loaded) update(snapshotId, this.vib)
      return true
    } catch {}

    return false
  }

  /** 获取图集关键字信息 */
  fetchPicTotal = async () => {
    if (await this.throttle.cooling('picTotal', this.subjectId)) return false

    await monoStore.fetchPicTotalBatch(
      [...new Set([...this.subjectKeywords, ...this.crtKeywords])]
        .filter(item => !/[ －]/.test(item))
        .slice(0, 6)
    )
    await this.throttle.mark('picTotal', this.subjectId)

    return true
  }

  /** 获取好友动态 */
  fetchFriendsRating = () => {
    if (
      this._fetchFriendsRating ||
      !userStore.isLogin ||
      systemStore.setting.subjectRecentType !== '好友'
    ) {
      return false
    }

    this._fetchFriendsRating = true

    return queue(
      [
        () =>
          subjectStore.fetchRating(
            {
              subjectId: this.subjectId,
              status: 'doings',
              isFriend: true
            },
            true
          ),
        () =>
          subjectStore.fetchRating(
            {
              subjectId: this.subjectId,
              status: 'collections',
              isFriend: true
            },
            true
          )
      ],
      1
    )
  }

  /** 装载找条目快照数据 */
  fetchSnapshot = async () => {
    if (this.type === '动画') {
      if (this.animeInfo?.i) otaStore.fetchAnime(this.animeInfo.i)
      return
    }

    if (this.type === '游戏') {
      await this.fetchExternalScreenshots()
      if (this.gameInfo?.i) otaStore.fetchGame(this.gameInfo.i)
      return
    }
  }
}
