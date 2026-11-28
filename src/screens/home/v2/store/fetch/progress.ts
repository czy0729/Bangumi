/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页收视进度请求: 单条目进度与全量进度刷新
 */
import { userStore } from '@stores'
import { getTimestamp } from '@utils'
import { logger } from '@utils/dev'
import { H1, M5, WEB } from '@constants'
import { NAMESPACE } from '../ds'
import Computed from '../computed'

import type { SubjectId } from '@types'

export default class FetchProgress extends Computed {
  /** 进行中的全量收视进度请求, 供并发调用复用 (in-flight 去重) */
  userProgressAllTask: Promise<boolean> | null = null

  /** 请求条目收视进度 */
  fetchUserProgress = (subjectId?: SubjectId) => {
    return userStore.fetchUserProgress(subjectId)
  }

  /**
   * 全量刷新收视进度
   *
   * 不带 subject_id 请求 /user/{userId}/progress, 一次返回所有收藏条目的每章状态,
   * 用于上游进度 (网页端 / 其他设备) 变化后的及时同步, 避免逐条目受 6 小时节流闸门约束
   *
   * 并发调用直接复用进行中的请求 (in-flight 去重)
   *
   * @return 请求成功 (含节流命中) 返回 true, 未登录 / 不支持 / 请求失败返回 false
   */
  fetchUserProgressAll = (refresh: boolean = false) => {
    // refresh=true 强制发起新请求, 不复用进行中的旧任务
    // (典型场景: reOauth 后旧 token 的请求可能还卡在重试中, 必须用新 token 重拉)
    if (!refresh && this.userProgressAllTask) return this.userProgressAllTask

    const task = this.fetchUserProgressAllTask(refresh).finally(() => {
      if (this.userProgressAllTask === task) this.userProgressAllTask = null
    })
    this.userProgressAllTask = task
    return task
  }

  /** 全量刷新收视进度实现, 由 fetchUserProgressAll 包装以做 in-flight 去重 */
  fetchUserProgressAllTask = async (refresh: boolean = false) => {
    try {
      if (!this.isLogin) return false

      // WEB 构建走 fetchUserProgressV0, 仅支持单条目, 全量模式不可用
      if (WEB) return false

      if (!refresh) {
        // 上次成功: 1 小时节流
        if (getTimestamp() - Number(this.state.lastFetchedUserProgress) < H1) return true

        // 上次失败: 5 分钟抑制窗口, 避免离线 / 弱网下反复切 Tab 持续发全量请求
        if (getTimestamp() - Number(this.state.lastFailedUserProgress) < M5) return false
      }

      const data = await this.fetchUserProgress()

      // 成功响应是无参接口返回的数组; undefined 表示请求失败,
      // { code, error } 表示 API 错误体 (如 invalid_token), fetchAPI 不抛错而是原样返回。
      // 成功写节流时间戳; 失败写抑制窗口, 窗口内不再重发, 由单条目请求兜底
      if (!Array.isArray(data)) {
        logger.error(NAMESPACE, 'fetchUserProgressAll', '全量收视进度请求失败')
        this.setState({
          lastFailedUserProgress: getTimestamp()
        })
        return false
      }

      this.setState({
        lastFetchedUserProgress: getTimestamp()
      })
      return true
    } catch (error) {
      logger.error(NAMESPACE, 'fetchUserProgressAll', error)
      this.setState({
        lastFailedUserProgress: getTimestamp()
      })
      return false
    }
  }
}
