/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:33:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-17 07:24:36
 */
import { monoStore, otaStore, subjectStore, systemStore, userStore } from '@stores'
import { getStorage, getTimestamp, optimize, postTask, queue, setStorage } from '@utils'
import { logger } from '@utils/dev'
import { xhrCustom } from '@utils/fetch'
import { get, update } from '@utils/kv'
import { API_ANITABI, D1, D7, DEV, WEB } from '@constants'
import Game from './game'

import type { Vib } from '@stores/subject/types'
import type { AnitabiData } from '../../types'

/** 一次启动内第三方请求频率限制 */
const GLOBAL_FETCH_LIMIT = DEV ? 4 : 8
let globalFetchVIBCount = 0
let globalFetchAnitabiCount = 0

/** 其他扩展数据 (anitabi / VIB / 图集总数 / 好友动态) */
export default class Extend extends Game {
  /** 获取圣地巡游信息 */
  fetchAnitabi = async () => {
    const showAnitabi = this.layoutValue('showAnitabi')
    if (
      this.type !== '动画' ||
      this.nsfw ||
      showAnitabi === -1 ||
      !showAnitabi ||
      optimize(this.state.anitabi, D7)
    ) {
      return false
    }

    const now = getTimestamp()
    const snapshotId = `anitabi_${this.subjectId}` as const
    try {
      const snapshot = await get<AnitabiData>(snapshotId)
      if (snapshot && optimize(snapshot, D7)) {
        this.setState({
          anitabi: {
            ...snapshot,
            _loaded: now
          }
        })
        return true
      }
    } catch {}

    const fetchId = `fetchAnitabi|${this.subjectId}` as const
    let anitabi: Partial<AnitabiData> = {
      _loaded: now
    }
    const markFetched = () => {
      setStorage(fetchId, now)
      postTask(() => {
        update(snapshotId, anitabi)
      }, 0)
    }
    try {
      const fetchedAt = await getStorage(fetchId)
      if (!fetchedAt || getTimestamp() - Number(fetchedAt) >= D7) {
        if (globalFetchAnitabiCount >= GLOBAL_FETCH_LIMIT) {
          logger.warn('fetchAnitabi', 'limit denied')
          return false
        }
        globalFetchAnitabiCount += 1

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

        markFetched()
      }
    } catch (error) {
      // 404 表示该条目无 anitabi 数据, 按空结果落盘; 其余网络错误保留豁免以便自愈
      if (!(error instanceof Error && error.message === '404')) {
        logger.error(this.namespace, 'fetchAnitabi', error)
        return false
      }

      markFetched()
    }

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
      optimize(this.vib, D1)
    ) {
      return false
    }

    const snapshotId = `vib_${this.subjectId}`
    try {
      const snapshot = await get<Vib>(snapshotId)
      if (snapshot && getTimestamp() - Number(snapshot._loaded || 0) <= D1) {
        subjectStore.updateVIB(this.subjectId, snapshot)
        if (!snapshot.avg) {
          postTask(() => {
            subjectStore.fetchVIB(this.subjectId)
          }, 0)
        }
        return true
      }
    } catch {}

    try {
      await subjectStore.fetchVIB(this.subjectId)
      if (WEB) return true

      if (this.type === '动画') {
        if (globalFetchVIBCount >= GLOBAL_FETCH_LIMIT) {
          logger.warn('fetchVIB', 'limit denied')
          return false
        }
        globalFetchVIBCount += 1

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
    const { lastFetchPicTotalTS } = this.state
    const now = getTimestamp()
    if (lastFetchPicTotalTS && now - Number(lastFetchPicTotalTS || 0) <= D7) return false

    await monoStore.fetchPicTotalBatch(
      [...new Set([...this.subjectKeywords, ...this.crtKeywords])]
        .filter(item => !/[ －]/.test(item))
        .slice(0, 6)
    )
    this.setState({
      lastFetchPicTotalTS: now
    })
    this.save()

    return true
  }

  private _fetchFriendsRating = false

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
