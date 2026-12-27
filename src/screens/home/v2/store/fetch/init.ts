/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页初始化请求编排: 全量进度 / 收藏与条目队列 / 授权过期重试
 */
import { userStore } from '@stores'
import { feedback, getTimestamp, info } from '@utils'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { D } from '@constants'
import { NAMESPACE } from '../ds'
import FetchMisc from './misc'

/** 是否重新授权中 */
let reOauthing: boolean

/** 首屏队列等待全量收视进度的上限 (毫秒), 超时按未刷新处理由单条目请求兜底 */
const USER_PROGRESS_ALL_TIMEOUT = 3000

/** 等待 Promise, 超时返回 fallback; Promise 先完成时清除计时器 */
function withTimeout(promise: Promise<boolean>, ms: number, fallback: boolean) {
  let timer: ReturnType<typeof setTimeout>
  const timeout = new Promise<boolean>(resolve => {
    timer = setTimeout(() => resolve(fallback), ms)
  })
  return Promise.race([
    promise.then(
      value => {
        clearTimeout(timer)
        return value
      },
      () => {
        clearTimeout(timer)
        return fallback
      }
    ),
    timeout
  ])
}

export default class FetchInit extends FetchMisc {
  /** 初始化请求 */
  initFetch = async (refresh: boolean = false) => {
    if (this.state.progress.fetching) {
      info('正在刷新条目信息')
      return
    }

    // 本次刷新所属的代号: initQueue 的网络等待期间若登录态切换 (resetQueue 自增) 则放弃
    const generation = this.queueGeneration

    // 收视进度与条目信息解耦: 手动刷新强制拉, 自动路径走 1 小时节流
    // 与收藏拉取并发, 结果在 initQueue 内等待, 全量成功时队列内的单条目进度刷新可跳过
    const userProgressAllTask = this.fetchUserProgressAll(refresh)

    let { _loaded } = this.collection
    if (typeof _loaded !== 'number') _loaded = 0

    // 6 天强制刷新一次
    const needFullFetch =
      refresh || getTimestamp() - _loaded > D * 6 || !this.collection.list.length

    let queued: boolean | 'busy'
    try {
      queued = await this.initQueue(needFullFetch ? undefined : 6, userProgressAllTask, generation)
    } catch (error) {
      logger.error(NAMESPACE, 'initQueue', error)
      return false
    }

    // 已有队列在跑: 本次没有真正排队, 也不需要再拉收藏时间线
    if (queued === 'busy') return true

    if (queued) {
      this.fetchCollectionTimelines()
      return true
    }

    if (!userStore.isWebLogin || !userStore.tokenExpired || reOauthing) return false

    reOauthing = true
    try {
      if (!(await userStore.reOauth()) || generation !== this.queueGeneration) return false
      const result = await this.initQueue(undefined, this.fetchUserProgressAll(true), generation)
      if (result !== true || generation !== this.queueGeneration || userStore.tokenExpired)
        return false

      feedback()
      info('重新授权成功')
      t('其他.重新授权')
      this.fetchCollectionTimelines()
      return true
    } catch (error) {
      logger.error(NAMESPACE, 'initQueue', error)
      return false
    } finally {
      reOauthing = false
    }
  }

  /** 初始化进度和条目等数据 */
  initQueue = async (
    count?: number,
    userProgressAllTask?: Promise<boolean>,
    generation: number = this.queueGeneration
  ): Promise<boolean | 'busy'> => {
    const [collection, skipUserProgress] = await Promise.all([
      userStore.fetchCollection(),
      // 弱网下全量进度响应可能达数秒, 超时按未刷新处理继续进队列, 由单条目请求兜底
      userProgressAllTask
        ? withTimeout(userProgressAllTask, USER_PROGRESS_ALL_TIMEOUT, false)
        : Promise.resolve(false)
    ])

    if (generation !== this.queueGeneration) return 'busy'
    if (userStore.tokenExpired) return false

    // 本次请求确实成功 (拿到过有效响应), 只是在看收藏为空: 用户是真的 0 在看, 授权正常, 不能当成过期
    // (_ok 缺失表示旧缓存或请求失败, 落回原有分支)
    if (collection?._ok && !collection.list.length) return true

    if (collection?.list?.length) {
      return this.fetchSubjectsQueue(collection.list, count, skipUserProgress)
    }

    return false
  }
}
