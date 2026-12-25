/*
 * @Author: czy0729
 * @Date: 2020-03-08 20:48:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:45:00
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import store from '@utils/store'
import { sortList } from '@tinygrail/_/utils'
import { EXCLUDE_STATE, NAMESPACE, STATE } from './ds'
import { buildHoldingMap, getBandByPageLimit, isHolding, minStarForce } from './utils'

import type { TinygrailItem } from '@types'
import type { LabelKey } from './types'

const HOLDING_TTL = 60

export default class ScreenTinygrailStar extends store<typeof STATE> {
  state = observable(STATE)

  private holdingRequest: Promise<unknown> | null = null

  init = async () => {
    const storage =
      ((await this.getStorage(NAMESPACE)) as Partial<typeof STATE> | undefined) || {}
    const band = getBandByPageLimit(
      Number(storage.page) || STATE.page,
      Number(storage.limit) || STATE.limit
    )
    const page = band.page
    const limit = band.limit

    this.setState({
      ...storage,
      page,
      limit,
      ...EXCLUDE_STATE,
      _loaded: true
    })

    const { page: currentPage, limit: currentLimit } = this.state
    return this.fetchStarData(currentPage, currentLimit)
  }

  save = () => {
    return this.saveStorage(NAMESPACE, EXCLUDE_STATE)
  }

  // -------------------- fetch --------------------
  /** 通天塔(β) */
  fetchStar = (page: number, limit: number) => {
    return tinygrailStore.fetchStar(page, limit)
  }

  /** 当前分区数据 (带请求竞态守卫与失败标记) */
  fetchStarData = async (page: number = this.state.page, limit: number = this.state.limit) => {
    this.setState({ error: false })
    try {
      const data = await this.fetchStar(page, limit)
      if (page === this.state.page && limit === this.state.limit && !data?._loaded) {
        this.setState({ error: true })
      }
      return data
    } catch {
      if (page === this.state.page && limit === this.state.limit) {
        this.setState({ error: true })
      }
      return undefined
    }
  }

  /** 持仓与固定资产数据 (按需请求, 60s 内复用缓存) */
  fetchHoldings = (force = false): Promise<unknown> => {
    if (this.holdingRequest) {
      return force ? this.holdingRequest.then(() => this.fetchHoldings(true)) : this.holdingRequest
    }

    const loadedAt = Number(tinygrailStore.myCharaAssets._loaded) || 0
    if (!force && this.holdingLoaded && getTimestamp() - loadedAt < HOLDING_TTL) {
      return Promise.resolve()
    }

    this.setState({ holdingError: false })
    this.holdingRequest = Promise.all([
      tinygrailStore.fetchMyCharaAssets(),
      tinygrailStore.fetchTemple()
    ])
      .then(() => {
        if (!this.holdingLoaded) this.setState({ holdingError: true })
      })
      .catch(() => {
        if (!this.holdingLoaded) this.setState({ holdingError: true })
      })
      .finally(() => {
        this.holdingRequest = null
      })
    return this.holdingRequest
  }

  /** 下拉刷新当前塔段 (持仓模式下同时刷新持仓) */
  refresh = async () => {
    const { page, limit, label } = this.state
    if (label === '持仓') {
      await Promise.all([this.fetchStarData(page, limit), this.fetchHoldings(true)])
      return
    }
    await this.fetchStarData(page, limit)
  }

  /** 通天塔指数 */
  fetchStarIndex = async () => {
    const { list } = await tinygrailStore.fetchStar(1, 100)
    const starIndexWeight = list.reduce((sum, char) => {
      return sum + char.rate || 0
    }, 0)
    if (starIndexWeight) {
      this.setState({
        starIndexWeight: Math.floor(starIndexWeight)
      })
      this.save()
    }
  }

  // -------------------- get --------------------
  /** 通天塔(β) */
  @computed get star() {
    const { page, limit } = this.state
    return tinygrailStore.star(`${page}|${limit}`)
  }

  /** 持仓源数据是否已加载 */
  @computed get holdingLoaded() {
    return !!tinygrailStore.myCharaAssets._loaded && !!tinygrailStore.temple()._loaded
  }

  /** 角色 Id -> 持股与固定资产 */
  @computed get holdingMap() {
    const { chara } = tinygrailStore.myCharaAssets
    const temple = tinygrailStore.temple()
    return buildHoldingMap(chara?.list || [], temple?.list || [])
  }

  /** 当前塔段内持仓角色数 (持仓数据加载后才有意义) */
  @computed get ownedCount() {
    if (!this.holdingLoaded) return 0
    const map = this.holdingMap
    return (this.star?.list || []).reduce((total, item) => total + (isHolding(map[item.id]) ? 1 : 0), 0)
  }

  /** 当前塔段最低正星之力门槛 */
  @computed get minStarForces() {
    return minStarForce(this.star?.list || [])
  }

  /** 排序后的展示列表 (持仓模式只做弱化, 不筛除) */
  @computed get displayList(): TinygrailItem[] {
    const { sort, direction } = this.state
    const list = this.star?.list || []
    return sort ? sortList(sort, direction, list) : list
  }

  // -------------------- page --------------------
  setPage = async (page: number, limit: number) => {
    if (page === this.state.page && limit === this.state.limit && this.star?._loaded) {
      return
    }
    this.setState({ page, limit })
    await this.fetchStarData(page, limit)
    this.save()
  }

  setLabel = (label: string) => {
    const next: LabelKey = label === '持仓' ? '持仓' : '全局'
    this.setState({ label: next })
    if (next === '持仓') this.fetchHoldings()
  }

  onSortPress = (value: string) => {
    const { sort, direction } = this.state
    if (value === sort) {
      if (direction === 'down') {
        this.setState({ direction: 'up' })
      } else {
        this.setState({ sort: '', direction: '' })
      }
    } else {
      this.setState({ sort: value, direction: 'down' })
    }
    this.save()
  }

  /** 显示 / 收起星之力日志抽屉 (与小圣杯首页一致) */
  onToggleLogs = () => {
    this.setState({ showLogs: !this.state.showLogs })
  }

  onSortLongPress = () => {
    if (!this.state.sort) return
    this.setState({ sort: '', direction: '' })
    this.save()
  }
}
