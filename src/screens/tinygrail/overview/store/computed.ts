/*
 * @Author: czy0729
 * @Date: 2024-12-16 20:06:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { computed } from 'mobx'
import { tinygrailStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { levelList, sortList } from '@tinygrail/_/utils'
import { TABS } from '../ds'
import State from './state'

import type { TabsKey } from '../types'

export default class Computed extends State {
  @computed get currentKey() {
    return (TABS[this.state.page] || TABS[0]).key
  }

  @computed get levelMap() {
    const { list } = this.list(this.currentKey)
    const data: Record<string | number, number> = {}
    list.forEach(item => {
      const level = item.level ?? 'undefined'
      data[level] = (data[level] || 0) + 1
    })
    return data
  }

  list = computedFn((key: TabsKey = TABS[0].key) => {
    return tinygrailStore.list(key)
  })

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
      _list = {
        ..._list,
        list: sortList(this.state.sort, this.state.direction, _list.list)
      }
    }

    return _list
  })
}
