/*
 * @Author: czy0729
 * @Date: 2019-11-29 21:58:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { t } from '@utils/fetch'
import store from '@utils/store'
import { levelList, sortList } from '@tinygrail/_/utils'
import { NAMESPACE, STATE, TABS } from './ds'

import type { Direction, TabsKey } from './types'

export default class ScreenTinygrailValhall extends store<typeof STATE> {
  state = observable(STATE)

  init = async () => {
    const { _loaded } = this.state
    const current = getTimestamp()
    const needFetch = !_loaded || current - Number(_loaded) > 60

    const state = await this.getStorage(NAMESPACE)
    const page = TABS[state.page] ? state.page : 0
    this.setState({
      ...state,
      page,
      _loaded: needFetch ? current : _loaded
    })

    if (needFetch) this.fetchList(TABS[page].key)
    return state
  }

  // -------------------- fetch --------------------
  /** 当前标签页列表 */
  fetchList = (key: TabsKey = this.currentKey, force = false) => {
    return key === 'fantasy'
      ? tinygrailStore.fetchFantasyList(force)
      : tinygrailStore.fetchValhallList()
  }

  // -------------------- get --------------------
  /** 当前标签页 */
  @computed get currentKey(): TabsKey {
    return (TABS[this.state.page] || TABS[0]).key
  }

  /** 英灵殿 */
  @computed get valhallList() {
    return tinygrailStore.valhallList
  }

  /** 幻想乡 */
  @computed get fantasyList() {
    return tinygrailStore.fantasy
  }

  /** 按标签页取源列表 */
  list = computedFn((key: TabsKey = TABS[0].key) => {
    return key === 'fantasy' ? this.fantasyList : this.valhallList
  })

  /** 按标签页取筛选排序后的列表 */
  computedList = computedFn((key: TabsKey) => {
    const list = this.list(key)
    if (!list._loaded) return list

    let _list = list
    if (this.state.level) {
      _list = {
        ..._list,
        list: levelList(this.state.level, _list.list)
      }
    }

    if (this.state.sort) {
      const sortSource =
        key === 'fantasy'
          ? _list.list.map(item => ({ ...item, state: item.userAmount }))
          : _list.list
      _list = {
        ..._list,
        list: sortList(this.state.sort, this.state.direction, sortSource)
      }
    }

    return _list
  })

  /** 当前标签页各等级数量 */
  @computed get levelMap() {
    const { list } = this.list(this.currentKey)
    const data: Record<string | number, number> = {}
    list.forEach(item => {
      const level = item.level ?? 'undefined'
      data[level] = (data[level] || 0) + 1
    })
    return data
  }

  // -------------------- page --------------------
  /** 标签页切换 */
  onChange = (page: number) => {
    if (page === this.state.page) return
    const tab = TABS[page]
    if (!tab) return

    t('英灵殿.标签页切换', {
      page
    })

    this.setState({
      page
    })
    this.saveStorage(NAMESPACE)

    const { _loaded } = this.list(tab.key)
    if (!_loaded || getTimestamp() - Number(_loaded) > 60) this.fetchList(tab.key)
  }

  /** 设置前往 */
  onSelectGo = (title: string) => {
    t('英灵殿.设置前往', {
      title
    })

    this.setState({
      go: title
    })
    this.saveStorage(NAMESPACE)
  }

  /** 筛选 */
  onLevelSelect = (level: string) => {
    t('英灵殿.筛选', {
      level
    })

    this.setState({
      level
    })
    this.saveStorage(NAMESPACE)
  }

  /** 长按取消排序 */
  onSortLongPress = () => {
    this.setState({
      sort: '',
      direction: ''
    })
    this.saveStorage(NAMESPACE)

    t('英灵殿.排序', {
      sort: '',
      direction: ''
    })
  }

  /** 排序 */
  onSortPress = (item: string) => {
    const { sort, direction } = this.state
    if (item === sort) {
      let nextSort = item
      let nextDirection: Direction = 'down'
      if (direction === 'down') {
        nextDirection = 'up'
      } else if (direction === 'up') {
        nextSort = ''
        nextDirection = ''
      }

      t('英灵殿.排序', {
        sort: nextSort,
        direction: nextDirection
      })

      this.setState({
        sort: nextSort,
        direction: nextDirection
      })
    } else {
      t('英灵殿.排序', {
        sort: item,
        direction: 'down'
      })

      this.setState({
        sort: item,
        direction: 'down'
      })
    }

    this.saveStorage(NAMESPACE)
  }
}
