/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 放送日分组与切日边界
 */
jest.mock('@constants', () => ({ IMG_HEIGHT: 100, IMG_WIDTH: 70, LIST_EMPTY: {} }))
jest.mock('@stores/calendar/onair', () => ({ ON_AIR: { 9: { timeCN: '0130' } } }))

import { INIT_CALENDAR } from '@stores/calendar/init'
import {
  formatTime,
  getBroadcastDays,
  getBroadcastNow,
  getBroadcastPage,
  getDateRoutes,
  getTime,
  getWeekStart,
  isEstimatedPage
} from '../utils'

import type { CalendarItem } from '@stores/calendar/types'

function item(id: number, timeLocal?: string, timeCN?: string) {
  return { id, timeLocal, timeCN } as CalendarItem
}

function week() {
  return INIT_CALENDAR.list.map(({ weekday }) => ({ weekday, items: [] as CalendarItem[] }))
}

describe('getBroadcastDays', () => {
  it('周一凌晨归周日，晚间、深夜、未知依次排列，05:00 留在周一', () => {
    const list = week()
    list[0].items = [item(1, '0459'), item(2, '0500'), item(3, '0000')]
    list[6].items = [item(4), item(5, '2300')]
    const days = getBroadcastDays(list, true)
    expect(days[6].items.map(entry => formatTime(getTime(entry)))).toEqual([
      '23:00',
      '24:00',
      '28:59',
      ''
    ])
    expect(days[0].items.map(entry => entry.id)).toEqual([2])
    expect(days.flatMap(day => day.items)).toHaveLength(5)
  })

  it('优先使用本地时间，缺失时使用中国时间或内置时间', () => {
    const list = week()
    list[2].items = [item(1, '0600', '0130'), item(2, '', '0200'), item(9)]
    const days = getBroadcastDays(list, true)
    expect(days[1].items.map(entry => entry.timeLocal)).toEqual(['2530', '2600'])
    expect(days[2].items.map(entry => entry.id)).toEqual([1])
  })

  it('切回普通时间时保留原始星期、时间和同一时刻的多个条目', () => {
    const list = week()
    list[1].items = [item(1, '2200'), item(2, '0130'), item(3, '0130')]
    expect(getBroadcastDays(list, true)[0].items).toHaveLength(2)
    const days = getBroadcastDays(list, false)
    expect(days[0].items).toHaveLength(0)
    expect(days[1].items.map(entry => entry.timeLocal)).toEqual(['0130', '0130', '2200'])
    expect(list[1].items.map(entry => entry.id)).toEqual([1, 2, 3])
  })
})

describe('getDateRoutes', () => {
  it('跨年时覆盖上周一至下周日，同一周内的日期范围不变', () => {
    const start = getWeekStart(new Date(2027, 0, 3, 23, 59))
    expect(start).toBe(getWeekStart(new Date(2026, 11, 28)))
    const routes = getDateRoutes(start)
    expect(routes).toHaveLength(21)
    expect(new Set(routes.map(route => route.key)).size).toBe(21)
    expect(routes[0]).toMatchObject({ title: '周一', monthDay: '12-21' })
    expect(routes[7]).toMatchObject({ title: '周一', monthDay: '12-28' })
    expect(routes[11]).toMatchObject({ title: '周五', monthDay: '1-1' })
    expect(routes[20]).toMatchObject({ title: '周日', monthDay: '1-10' })
    expect(routes.filter(route => !isEstimatedPage(route.page)).map(route => route.page)).toEqual([
      7, 8, 9, 10, 11, 12, 13
    ])
  })

  it('周一凌晨定位上周日，切日后回到本周一', () => {
    const now = new Date(2026, 11, 28, 4, 59)
    expect(getBroadcastPage(true, now)).toBe(6)
    expect(getBroadcastPage(false, now)).toBe(7)
    now.setHours(5, 0)
    expect(getBroadcastPage(true, now)).toBe(7)
    expect(getBroadcastPage(true, new Date(2027, 0, 3, 12))).toBe(13)
  })
})

describe('getBroadcastNow', () => {
  it('凌晨定位到前一放送日，05:00 起恢复当天', () => {
    const monday = new Date(2026, 11, 28, 4, 59)
    expect(getBroadcastNow(true, monday)).toEqual({ weekday: 7, time: '2859' })
    expect(getBroadcastNow(false, monday)).toEqual({ weekday: 1, time: '0459' })
    monday.setHours(5, 0)
    expect(getBroadcastNow(true, monday)).toEqual({ weekday: 1, time: '0500' })
  })
})
