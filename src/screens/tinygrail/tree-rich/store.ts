/*
 * @Author: czy0729
 * @Date: 2019-11-27 20:42:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富指标、筛选与刷新
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { getTimestamp, info } from '@utils'
import { t } from '@utils/fetch'
import store from '@utils/store'
import { TINYGRAIL_CALCULATE_RICH_TYPE } from '@constants'
import { EXCLUDE_STATE, KEY, NAMESPACE, STATE } from './ds'
import { summarize } from './utils'

import type { UserId } from '@types'

export default class ScreenTinygrailTreeRich extends store<typeof STATE> {
  state = observable(STATE)

  init = async () => {
    const saved: unknown = await this.getStorage(NAMESPACE)
    const value = saved && typeof saved === 'object' && 'calculateType' in saved && saved.calculateType
    const metric = TINYGRAIL_CALCULATE_RICH_TYPE.find(item => item.value === value)
    this.setState({ calculateType: metric?.value ?? STATE.calculateType, _loaded: true })
    const { _loaded } = tinygrailStore.rich(KEY)
    if (!_loaded || getTimestamp() - Number(_loaded) > 60) await this.fetchRich()
  }

  @computed get list() {
    const rich = tinygrailStore.rich(KEY)
    return rich._loaded ? rich.list : this.state.fallback
  }

  @computed get summary() {
    const { calculateType, hidden } = this.state
    return summarize(this.list, calculateType, hidden)
  }

  @computed get hiddenUsers() {
    const ids = new Set(this.state.hidden)
    return this.list.filter(item => ids.has(String(item.userId)))
  }

  fetchRich = async () => {
    if (this.state.loading || !this.state._loaded) return
    // 全局首富请求失败时会清空该页缓存。
    const previous = this.list
    this.setState({ loading: true, failed: false, fallback: previous })
    try {
      const result = await tinygrailStore.fetchRich(KEY)
      if (!result?._loaded) throw new Error('首富榜加载失败')
      const ids = new Set(this.list.map(item => String(item.userId)))
      this.setState({ fallback: [], hidden: this.state.hidden.filter(id => ids.has(id)) })
    } catch {
      this.setState({ failed: true })
      if (previous.length) info('刷新失败，已保留上次数据')
    } finally {
      this.setState({ loading: false })
    }
  }

  refresh = () => {
    if (this.state.loading || !this.state._loaded) return
    t('前百首富.刷新')
    return this.fetchRich()
  }

  hide = (userId: UserId) => {
    const id = String(userId)
    const { hidden } = this.state
    if (!hidden.includes(id)) this.setState({ hidden: [...hidden, id] })
  }

  restore = (userId?: UserId) => {
    this.setState({
      hidden: userId == null ? [] : this.state.hidden.filter(id => id !== String(userId))
    })
  }

  onCalculateTypeSelect = (label: string) => {
    const metric = TINYGRAIL_CALCULATE_RICH_TYPE.find(item => item.label === label)
    if (!metric || metric.value === this.state.calculateType) return
    t('前百首富.选择计算类型', { type: label })
    this.setState({ calculateType: metric.value, hidden: [] })
    this.saveStorage(NAMESPACE, EXCLUDE_STATE)
  }
}
