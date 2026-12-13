/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:00:00
 *
 * 首页条目队列请求: 队列代号 / 条目进度指示位 / 条目信息并发队列
 */
import { subjectStore } from '@stores'
import { getTimestamp, queue } from '@utils'
import { logger } from '@utils/dev'
import { H6 } from '@constants'
import { EXCLUDE_STATE, NAMESPACE } from '../ds'
import FetchProgress from './progress'

import type { SubjectId, UserCollectionItem } from '@types'

export default class FetchQueue extends FetchProgress {
  /** 队列代号, 登录态切换时自增, 用于作废旧队列的进度写入与快照清理 */
  queueGeneration = 0

  /** 作废正在执行的队列 (登录态切换时调用); 进度由调用方的 initStore 统一复位 */
  resetQueue = () => {
    this.queueGeneration += 1
  }

  /** 取空闲的条目进度指示位 */
  getFetchingSubjectKey = (): 'fetchingSubjectId1' | 'fetchingSubjectId2' =>
    this.state.progress.fetchingSubjectId2 ? 'fetchingSubjectId1' : 'fetchingSubjectId2'

  /** 写条目进度指示位; 队列代号变化 (登录态切换) 后不再写入 */
  setFetchingSubjectId = (
    key: 'fetchingSubjectId1' | 'fetchingSubjectId2',
    subjectId: SubjectId,
    generation: number = this.queueGeneration
  ) => {
    if (generation !== this.queueGeneration) return

    this.setState({
      progress: {
        [key]: subjectId
      }
    })
  }

  /** 条目是否需要请求 */
  needFetchSubject = (subjectId: SubjectId, index: number = 0) => {
    const subject = this.subject(subjectId)
    let { _loaded } = subject
    if (typeof _loaded !== 'number') _loaded = 0

    // 每个条目再次请求间隔以 6 小时为间隔 index 为递增
    return subject?._responseGroup !== 'large' || getTimestamp() - _loaded >= H6 * (index + 1)
  }

  /** 请求条目信息 */
  fetchSubject = async (
    subjectId: SubjectId,
    index: number = 0,
    refreshUserProgress: boolean = false,
    // 队列代号: 队列内传入入队时的代号, 单独调用默认取当前代号
    generation: number = this.queueGeneration
  ) => {
    if (!this.needFetchSubject(subjectId, index)) return true

    const key = this.getFetchingSubjectKey()
    this.setFetchingSubjectId(key, subjectId, generation)

    // 全量收视进度刚刷新成功时跳过单条目进度请求, 数据已被全量覆盖
    if (refreshUserProgress) await this.fetchUserProgress(subjectId)
    await subjectStore.fetchSubject(subjectId)

    this.setFetchingSubjectId(key, 0, generation)
    return true
  }

  /** 队列请求条目信息 */
  fetchSubjectsQueue = async (
    list: UserCollectionItem[] = [],
    count?: number,
    skipUserProgress: boolean = false
  ): Promise<true | 'busy'> => {
    // 已有队列在跑: 返回独立标记, 既不能当成授权过期, 也不能当成本次真的跑过队列
    if (this.state.progress.fetching) return 'busy'

    const generation = this.queueGeneration
    const sortedList = this.sortList(list)
    const limitedList = typeof count === 'number' && count ? sortedList.slice(0, count) : sortedList

    // 只把真正会发请求的条目入队; index 沿用截断后的原位 (请求间隔随 index 递增)
    const targets = limitedList
      .map(({ subject_id }, index) => ({ subject_id, index }))
      .filter(({ subject_id, index }) => this.needFetchSubject(subject_id, index))

    // 进度总数取本次实际请求的条目数, 与筛选栏显示的收藏总数无关
    const total = targets.length

    // 没有需要请求的条目时不进 fetching, 也不写 progress, 避免无谓的状态变更
    if (!total) return true

    // 用局部计数而不是读 state 自增: 并发任务 (queue 内部 pLimit) 同时完成时读改写会丢增量
    let done = 0
    const fetchs = targets.map(({ subject_id, index }) => async () => {
      try {
        // 全量收视进度已刷新成功时跳过单条目进度请求, 数据已被全量覆盖
        return await this.fetchSubject(subject_id, index, !skipUserProgress, generation)
      } finally {
        // 每个条目结束都累加, 最终 current 等于本次入队条目数
        done += 1
        // 队列已被作废 (登录态切换) 时不再写进度
        if (generation === this.queueGeneration) {
          this.setState({
            progress: {
              current: done
            }
          })
        }
      }
    })

    this.setState({
      progress: {
        fetching: true,
        current: 0,
        total
      }
    })

    try {
      await queue(fetchs, 2)
    } catch (error) {
      // 任一请求失败不能中断队列, 否则 progress.fetching 永久为 true, 后续刷新会被拦截
      logger.error(NAMESPACE, 'fetchSubjectsQueue', error)
    } finally {
      // 队列已被作废时不能复位新一轮队列的进度与快照
      if (generation === this.queueGeneration) {
        this.setState({
          progress: EXCLUDE_STATE.progress
        })
        // 队列结束后列表按真实收藏重算, 清掉本次刷新期间的快照
        this.clearListSnapshots()
      }
    }

    return true
  }
}
