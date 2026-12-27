/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页初始化编排: 登录态变化重建 / 状态恢复 / 请求调度
 */
import { getTimestamp, postTask } from '@utils'
import { logger } from '@utils/dev'
import { get } from '@utils/thirdParty/protobuf'
import { EXCLUDE_STATE, NAMESPACE } from '../ds'
import InitUser, { USER_INIT_STATE } from './user'

import type { STATE } from '../ds'

/** 是否初始化 */
let inited: boolean

/** 上次初始化时的登录态 */
let initedUser: string

export default class HomeInit extends InitUser {
  /** 初始化 */
  init = async () => {
    const loggedIn = this.isLogin
    const user = loggedIn ? String(this.userId) : ''

    // 登录态变化 (未登录 -> 登录 / 退出后重新登录) 需要按新账号重建状态与请求
    if (inited && initedUser === user) {
      // 回 Tab 时静默全量刷新收视进度, 应对上游进度已变化的情况 (内部 1 小时节流, 失败已记录日志)
      this.fetchUserProgressAll()
      return
    }

    // 作废旧队列并丢弃上一批收藏的列表快照, 避免其进度写入与快照清理影响新一轮刷新
    this.resetQueue()
    this.clearListSnapshots()

    inited = false
    initedUser = user
    this.userProgressAllTask = null

    if (loggedIn) {
      // 设备信息每次进程只上报一次, 重新登录不重复 boot+1
      if (!USER_INIT_STATE.inited) this.initUser()
      inited = true

      // 4 秒内登录态再次变化时 (resetQueue 已自增代号), 旧回调不再执行
      const generation = this.queueGeneration
      postTask(() => {
        if (generation !== this.queueGeneration) return

        this.initFetch().catch(error => {
          logger.error(NAMESPACE, 'initFetch', error)
        })
      }, 4000)
    }

    await this.initStore()

    return true
  }

  /** 初始化状态 */
  initStore = async () => {
    const storageData = await this.getStorageOnce<typeof STATE, typeof EXCLUDE_STATE>(NAMESPACE)

    // 标签页配置可能在登录后随设置同步变化, 页码收敛到可用范围, 已渲染过的页合并保留
    const page = Math.min(
      Math.max(0, Number(storageData?.page ?? this.state.page) || 0),
      Math.max(0, this.tabs.length - 1)
    )

    this.setState({
      ...storageData,
      ...EXCLUDE_STATE,
      page,
      renderedTabsIndex: Array.from(new Set([...this.state.renderedTabsIndex, page])),
      loadedBangumiData: !!get('bangumi-data')?.length,
      _loaded: getTimestamp()
    })
  }
}
