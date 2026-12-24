/*
 * @Author: czy0729
 * @Date: 2025-07-08 15:49:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富页面计算属性
 */
import { tinygrailStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { TABS } from '../ds'
import State from './state'

import type { TinygrailWealthSort } from '@types'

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
}
