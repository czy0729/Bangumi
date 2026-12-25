/*
 * @Author: czy0729
 * @Date: 2025-07-08 15:49:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富页面计算属性
 */
import { computed } from 'mobx'
import { tinygrailStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { RICH_SORT, TABS } from '../ds'
import State from './state'

import type { TinygrailWealthSort, UserId } from '@types'

export default class Computed extends State {
  key = computedFn((page: number) => {
    return TABS[page].key
  })

  title = computedFn((page: number) => {
    return TABS[page].title
  })

  /** 财富榜 */
  wealth = computedFn((sort: TinygrailWealthSort) => {
    return tinygrailStore.wealth(sort)
  })

  /** 最近活跃时间映射 */
  @computed get lastActiveMap() {
    const map: Record<string, string> = {}
    const { list } = tinygrailStore.rich(RICH_SORT)
    for (const item of list) {
      if (item.userId !== undefined) map[String(item.userId)] = item.lastActiveDate || ''
    }
    return map
  }

  /** 最近活跃时间 */
  lastActive = computedFn((userId: UserId) => {
    return this.lastActiveMap[String(userId)] || ''
  })
}
