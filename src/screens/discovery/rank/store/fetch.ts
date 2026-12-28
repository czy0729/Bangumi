/*
 * @Author: czy0729
 * @Date: 2024-05-24 10:13:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-28 20:00:00
 *
 * 排行榜请求: 排行榜数据 / 收藏状态队列与云快照读写
 */
import { collectionStore, tagStore } from '@stores'
import { ensureArrayLimit, getTimestamp, sleep } from '@utils'
import { get, update } from '@utils/kv'
import { D7, SNAPSHOT_FALLBACK_DELAY } from '@constants'
import Computed from './computed'
import { COLLECTION_QUEUE_DELAY, THIRD_PARTY_DELAY, THIRD_PARTY_LIMIT } from './ds'

import type { Rank } from '@stores/tag/types'
import type { SnapshotId } from '../types'

/** 若更新过则不会再主动更新 (模块级, 供测试重置) */
export const THIRD_PARTY_UPDATED: SnapshotId[] = []

export default class Fetch extends Computed {
  /** 未触发的延迟任务, 卸载时统一清理 */
  private delayTasks: ReturnType<typeof setTimeout>[] = []

  /** 延迟执行, 页面卸载后不再触发 */
  protected delay = (fn: () => void, ms: number) => {
    const handle = setTimeout(() => {
      this.delayTasks = this.delayTasks.filter(item => item !== handle)
      fn()
    }, ms)

    this.delayTasks.push(handle)
  }

  /** 清理延迟任务 */
  clearDelayTasks = () => {
    this.delayTasks.forEach(clearTimeout)
    this.delayTasks = []
  }

  /** 获取排行榜 */
  fetchRank = async () => {
    if (!this.state.pagination) return this.fetchRankWithoutPagination(true, false)

    const key = this.thirdPartyKey
    if (!this.rankRaw._loaded) this.fetchThirdParty()
    const data = await tagStore.fetchRank(this.query)
    if (!this.state.pagination || key !== this.thirdPartyKey) return data

    if (
      data.list.length &&
      // 只有明确知道云快照没有这个 key 的数据, 才主动更新云快照数据
      this.thirdPartyKey in this.state.ota
    ) {
      const ts = this.ota?.ts || 0
      const _loaded = getTimestamp()
      if (_loaded - ts >= D7) this.updateThirdParty()
    }

    this.fetchCollectionStatusQueue(data)

    return data
  }

  /** 获取排行榜 (不分页) */
  fetchRankWithoutPagination = async (refresh: boolean = false, force: boolean = refresh) => {
    const key = this.thirdPartyKey
    const data = await tagStore.fetchRankWithoutPagination(this.query, refresh, force)

    if (!this.state.pagination && key === this.thirdPartyKey) this.fetchCollectionStatusQueue(data)

    return data
  }

  /** 延迟获取收藏中的条目的具体收藏状态 */
  fetchCollectionStatusQueue = (data: Rank) => {
    if (!data._loaded || !data.list.some(item => item.collected)) return
    const key = this.thirdPartyKey
    this.delay(() => {
      if (key !== this.thirdPartyKey || this.rankRaw !== data) return
      collectionStore.fetchCollectionStatusQueue(
        data.list
          .filter(item => item.collected)
          .map(item => String(item.id).replace('/subject/', ''))
      )
    }, COLLECTION_QUEUE_DELAY)
  }

  /** 获取排行榜云快照 */
  fetchThirdParty = async () => {
    const key = this.thirdPartyKey
    await tagStore.init('rank')

    this.delay(async () => {
      if (key !== this.thirdPartyKey || this.state.ota[key] || this.rank._loaded) return

      const start = getTimestamp()
      const data = await get<Rank>(key)
      if (!data) {
        // 就算没有数据也插入 key, 用于判断是否需要更新云数据
        this.setState({
          ota: {
            ...this.state.ota,
            [key]: {
              list: [],
              _loaded: 0
            }
          }
        })
        return
      }

      // 快照只作慢加载兜底: 到兜底时间点才写入
      // 期间真实数据先返回的话不会上屏, 避免数据到齐后列表再跳变一次
      const wait = SNAPSHOT_FALLBACK_DELAY - (getTimestamp() - start)
      if (wait > 0) await sleep(wait)

      this.setState({
        ota: {
          ...this.state.ota,
          [key]: {
            ...data,
            _loaded: getTimestamp()
          }
        }
      })

      // 数据先到时 fetchRank 里的更新判断会因 key 未写入而跳过, 这里补一次
      // 期间用户切换筛选的话, 旧 key 的快照更新交给下次访问该 key
      if (
        this.rankRaw._loaded &&
        key === this.thirdPartyKey &&
        getTimestamp() - (this.state.ota[key]?.ts || 0) >= D7
      ) {
        this.updateThirdParty()
      }
    }, THIRD_PARTY_DELAY)
  }

  /** 上传预数据 */
  updateThirdParty = async () => {
    const key = this.thirdPartyKey
    if (THIRD_PARTY_UPDATED.includes(key)) return

    // 上传未过滤的原始数据, 受限用户的过滤结果不能残缺云端快照
    // 数据未加载或为空时不上传, 防止空列表覆盖云端已有快照
    if (!this.rankRaw._loaded || !this.rankRaw.list.length) return

    const list = this.rankRaw.list.map(({ collected, ...other }) => other)

    // 先记录再上传, 同一 key 的多次触发 (fetchRank 判断与兜底补丁) 只上传一次
    THIRD_PARTY_UPDATED.push(key)
    // 保留最新若干个 key, 旧 key 淘汰后可能重新上传, 但避免数组无界增长
    ensureArrayLimit(THIRD_PARTY_UPDATED, THIRD_PARTY_LIMIT, true)

    // 快照上传需要在页面退出后也能完成, 不纳入延迟任务清理
    setTimeout(() => {
      update(key, {
        list
      })
    }, 0)
  }
}
