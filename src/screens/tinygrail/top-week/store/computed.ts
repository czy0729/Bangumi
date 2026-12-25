/*
 * @Author: czy0729
 * @Date: 2025-07-26 21:32:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import { computed } from 'mobx'
import { tinygrailStore } from '@stores'
import State from './state'

import type { TinygrailTopWeekHistoryItem, TinygrailTopWeekItem } from '@types'

export default class Computed extends State {
  /** 每周萌王 */
  @computed get topWeek() {
    return tinygrailStore.topWeek
  }

  /** 历史萌王 */
  @computed get topWeekHistory() {
    return tinygrailStore.topWeekHistory(this.state.prev)
  }

  /** 当前期次榜单 */
  @computed get list(): Array<TinygrailTopWeekItem | TinygrailTopWeekHistoryItem> {
    const source = this.state.prev ? this.topWeekHistory : this.topWeek
    return source?.list || []
  }
}