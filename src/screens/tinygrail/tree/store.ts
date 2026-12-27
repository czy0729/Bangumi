/*
 * @Author: czy0729
 * @Date: 2019-11-20 22:23:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析数据、范围与筛选
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { info } from '@utils'
import { t } from '@utils/fetch'
import store from '@utils/store'
import { TINYGRAIL_ASSETS_TYPE, TINYGRAIL_CALCULATE_TYPE } from '@constants'
import { EXCLUDE_STATE, NAMESPACE, STATE, TINYGRAIL_VALHALL_ID } from './ds'
import { mergeHoldings, summarizeHoldings, validMetric } from './utils'

import type { Id } from '@types'
import type { Params } from './types'

export default class ScreenTinygrailTree extends store<typeof STATE> {
  params: Params

  state = observable(STATE)

  init = async () => {
    const saved: unknown = await this.getStorage(NAMESPACE)
    const options = saved && typeof saved === 'object' ? saved : {}
    const scope = 'type' in options ? options.type : undefined
    const type = TINYGRAIL_ASSETS_TYPE.find(item => item.value === scope)?.value ?? STATE.type
    const metric = 'calculateType' in options ? options.calculateType : undefined
    this.setState({
      type,
      calculateType: validMetric(this.isValhall ? 'mono' : type, metric),
      _loaded: true
    })
    await this.load(false)
  }

  @computed get isValhall() {
    return this.params.userName === TINYGRAIL_VALHALL_ID
  }

  @computed get scope() {
    return this.isValhall ? 'mono' : this.state.type
  }

  @computed get metric() {
    return TINYGRAIL_CALCULATE_TYPE.find(item => item.value === this.state.calculateType).label
  }

  @computed get holdings() {
    const { stocks, temples } = this.state
    return mergeHoldings(stocks, temples, this.isValhall)
  }

  private quotesPending = false

  private loadPrices = async (force = false, attempted?: ReadonlySet<number>) => {
    const { calculateType, hideLow, quoting } = this.state
    if (this.scope === 'mono' || (calculateType !== 'value' && !hideLow)) return
    if (quoting) {
      this.quotesPending = true
      return
    }
    const ids = this.holdings.filter(item => item.temple && item.price == null).map(item => item.id)
    if (!ids.length) return

    this.setState({ quoting: true })
    let nextAttempted: Set<number> | undefined = attempted ? new Set(attempted) : undefined
    try {
      const pending = ids.filter(
        id => !attempted?.has(id) && (force || !tinygrailStore.characters(id).current)
      )
      if (pending.length) {
        if (!nextAttempted) nextAttempted = new Set<number>()
        for (const id of pending) nextAttempted.add(id)
        await tinygrailStore.fetchCharactersList(pending)
      }
      const prices = new Map<number, number>()
      for (const id of ids) {
        const { current } = tinygrailStore.characters(id)
        if (current > 0) prices.set(id, current)
      }
      if (!prices.size) return
      const stocks = this.state.stocks.map(item => {
        const current = prices.get(Number(item.id))
        return current && !item.current ? { ...item, current } : item
      })
      const temples = this.state.temples.map(item => {
        const current = prices.get(Number(item.id))
        return current && item.current !== current ? { ...item, current } : item
      })
      if (
        stocks.some((item, index) => item !== this.state.stocks[index]) ||
        temples.some((item, index) => item !== this.state.temples[index])
      ) {
        this.setState({ stocks, temples })
      }
    } finally {
      this.setState({ quoting: false })
      if (this.quotesPending) {
        this.quotesPending = false
        void this.loadPrices(force, nextAttempted)
      }
    }
  }

  @computed get summary() {
    const { calculateType, hidden, hideLow } = this.state
    return summarizeHoldings(this.holdings, this.scope, calculateType, hidden, hideLow)
  }

  @computed get hiddenItems() {
    const ids = new Set(this.state.hidden)
    return this.holdings.filter(item => ids.has(item.id))
  }

  refresh = () => {
    if (this.state.loading || this.state.quoting || !this.state._loaded) return
    t('资产分析.刷新')
    return this.load(true)
  }

  private load = async (force: boolean) => {
    const user = this.params.userName || tinygrailStore.hash
    const valhall = this.isValhall
    const stocks = valhall ? tinygrailStore.valhallList : tinygrailStore.charaAll(user)
    const temples = valhall ? undefined : tinygrailStore.temple(user)
    const fetchStocks = force || !stocks._loaded
    const fetchTemples = !valhall && (force || !temples._loaded)
    this.setState({ loading: true, failed: false })
    try {
      const [nextStocks, nextTemples] = await Promise.all([
        !fetchStocks
          ? stocks
          : valhall
            ? tinygrailStore.fetchValhallList()
            : tinygrailStore.fetchCharaAll(user),
        fetchTemples ? tinygrailStore.fetchTemple(user) : temples
      ])
      // 圣殿和英灵殿请求失败时返回原缓存，成功时替换列表。
      if (!nextStocks?._loaded || (valhall && fetchStocks && nextStocks.list === stocks.list)) {
        throw new Error('持仓加载失败')
      }
      if (!valhall && (!nextTemples?._loaded || (fetchTemples && nextTemples.list === temples.list))) {
        throw new Error('圣殿加载失败')
      }
      this.setState({ stocks: nextStocks.list, temples: nextTemples?.list ?? [] })
      await this.loadPrices(force)
      if (this.state.hidden.length) {
        const ids = new Set(this.holdings.map(item => item.id))
        this.setState({ hidden: this.state.hidden.filter(id => ids.has(id)) })
      }
    } catch {
      this.setState({ failed: true })
      if (this.holdings.length) info('刷新失败，已保留上次数据')
    } finally {
      this.setState({ loading: false })
    }
  }

  hide = (id: Id) => {
    const { hidden } = this.state
    const key = Number(id)
    if (!hidden.includes(key)) this.setState({ hidden: [...hidden, key] })
  }

  restore = (id?: number) => {
    if (id == null) this.setState({ hidden: [], hideLow: false })
    else this.setState({ hidden: this.state.hidden.filter(key => key !== id) })
  }

  toggleLow = () => {
    this.setState({ hideLow: !this.state.hideLow })
    if (!this.state.loading) void this.loadPrices()
  }

  private saveOptions = () => {
    this.saveStorage(NAMESPACE, EXCLUDE_STATE)
    if (!this.state.loading) void this.loadPrices()
  }

  onTypeSelect = (label: string) => {
    const type = TINYGRAIL_ASSETS_TYPE.find(item => item.label === label)?.value
    if (!type || this.isValhall || type === this.scope) return
    t('资产分析.选择范围', { type: label })
    this.setState({
      type,
      calculateType: validMetric(type, this.state.calculateType),
      hidden: [],
      hideLow: false
    })
    this.saveOptions()
  }

  onCalculateTypeSelect = (label: string) => {
    const value = TINYGRAIL_CALCULATE_TYPE.find(item => item.label === label)?.value
    if (!value || value === this.state.calculateType) return
    if (validMetric(this.scope, value) !== value) return
    t('资产分析.选择计算类型', { type: label })
    this.setState({ calculateType: value, hidden: [], hideLow: false })
    this.saveOptions()
  }
}
