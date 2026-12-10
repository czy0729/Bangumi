/*
 * @Author: czy0729
 * @Date: 2024-07-17 03:35:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-03 20:37:36
 */
import { computed } from 'mobx'
import { calendarStore, discoveryStore } from '@stores'
import { date, getTimestamp } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { deepEqual } from '@utils/thirdParty/compare'
import State from './state'

import type { SubjectType } from '@types'
import type { CalendarItemFlat, HomeItem } from '@stores/calendar/types'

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

  /** 放送数据（已在 calendarStore 中缓存扁平化结果） */
  @computed get calendar(): CalendarItemFlat[] {
    return calendarStore.calendarFlat
  }

  /** 今日放送数据 */
  @computed get todayBangumi(): CalendarItemFlat[] {
    try {
      const calendar = this.calendar
      const len = calendar.length
      if (!len) return [] as CalendarItemFlat[]

      const time = date('Hi', getTimestamp())
      const current = parseInt(`${new Date().getDay() || 7}${time || '0000'}`)
      const index = calendar.findIndex(
        item => current >= parseInt(`${item.weekDayLocal || 7}${item.timeLocal || '0000'}`)
      )

      // 用取模实现循环，避免三倍复制
      const result: CalendarItemFlat[] = []
      for (let i = index - 10; i <= index + 1; i++) {
        result.push(calendar[((i % len) + len) % len])
      }
      return result.reverse()
    } catch (error) {
      return [] as CalendarItemFlat[]
    }
  }
}
