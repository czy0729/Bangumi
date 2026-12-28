/*
 * @Author: czy0729
 * @Date: 2024-07-17 03:35:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { computed } from 'mobx'
import { calendarStore, discoveryStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { deepEqual } from '@utils/thirdParty/compare'
import State from './state'

import type { SubjectType } from '@types'
import type { HomeItem } from '@stores/calendar/types'

export default class Computed extends State {
  /** 发现页信息聚合 */
  @computed get home() {
    return calendarStore.home
  }

  /** 今日上映 - 部。共 - 人收看今日番组 */
  @computed get today() {
    return calendarStore.home.today
  }

  /** 最近一次返回的好友频道列表, 内容不变时复用引用 */
  private _friendsChannelCache = new Map<
    SubjectType,
    ReturnType<typeof discoveryStore.channel>['friends']
  >()

  /** 最近一次返回的首页随机列表, 内容不变时复用引用 */
  private _randomHomeCache = new Map<SubjectType, HomeItem[]>()

  /** 首页随机列表: 数据真正变化时才返回新引用, 避免 observer 空渲染 */
  randomHomeList = computedFn((type: SubjectType) => {
    const next = this.state.randomHome[type] || []
    const previous = this._randomHomeCache.get(type)
    if (previous && deepEqual(previous, next)) return previous

    this._randomHomeCache.set(type, next)
    return next
  })

  /** 好友的频道聚合信息 */
  friendsChannel = computedFn((type: SubjectType) => {
    const next = discoveryStore.channel(type).friends
    const previous = this._friendsChannelCache.get(type)
    if (previous && deepEqual(previous, next)) return previous

    this._friendsChannelCache.set(type, next)
    return next
  })

  /** 每日放送原始分组 */
  @computed get calendar() {
    return calendarStore.calendar.list
  }
}
