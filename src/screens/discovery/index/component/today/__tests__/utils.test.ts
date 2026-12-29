/*
 * @Author: czy0729
 * @Date: 2026-12-29 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 *
 * 放送时间轴跨日分组与定位边界测试
 */
jest.mock('@constants', () => ({ IMG_HEIGHT: 100, IMG_WIDTH: 70, LIST_EMPTY: {} }))
jest.mock('@stores/calendar/onair', () => ({ ON_AIR: { 9: { timeCN: '0130' } } }))

import { INIT_CALENDAR } from '@stores/calendar/init'
import { getBroadcastDays, getBroadcastNow } from '../../../../calendar/utils'
import { getNowIndex, getNowOffset, getTimeline, getTodayOffset, INSET, STEP } from '../utils'

import type { CalendarItem } from '@stores/calendar/types'

function week() {
  return INIT_CALENDAR.list.map(({ weekday }) => ({ weekday, items: [] as CalendarItem[] }))
}

function show(id: number, timeLocal?: string) {
  return { id, timeLocal } as CalendarItem
}

describe('getTimeline', () => {
  it('周一晚间保留整个周日和周二，不延伸到周六或周三', () => {
    const list = week()
    list[5].items = [show(1, '2300')]
    list[6].items = [show(2, '2130'), show(3, '0000'), show(4, '1010'), show(5, '2215')]
    list[0].items = [show(6, '2200')]
    list[1].items = [show(7, '2358')]
    list[2].items = [show(8, '0000')]
    const items = getTimeline(getBroadcastDays(list, false), 1)
    expect(items.map(item => item.label)).toEqual([
      '00:00 · 昨天',
      '10:10 · 昨天',
      '21:30 · 昨天',
      '22:15 · 昨天',
      '22:00 · 今天',
      '23:58 · 明天'
    ])
    expect(getTodayOffset(items)).toBe(4 * STEP)
    expect(getNowIndex(items, '2200')).toBe(5)
  })

  it('深夜模式按 05:00 切日，跨周保留明天的深夜放送', () => {
    const list = week()
    list[5].items = [show(1, '2300')]
    list[0].items = [show(2, '0459'), show(3, '0500'), show(9)]
    list[1].items = [show(4, '0200'), show(5, '0500')]
    const days = getBroadcastDays(list, true)
    const now = getBroadcastNow(true, new Date(2026, 11, 28, 4, 59))
    const items = getTimeline(days, now.weekday)
    expect(items.map(item => item.label)).toEqual([
      '23:00 · 昨天',
      '25:30 · 今天',
      '28:59 · 今天',
      '05:00 · 明天',
      '26:00 · 明天'
    ])
    expect(getTodayOffset(items)).toBe(STEP)
    expect(getNowIndex(items, now.time)).toBe(3)
    const after = getBroadcastNow(true, new Date(2026, 11, 28, 5))
    expect(getTimeline(days, after.weekday).map(item => item.label)).toEqual([
      '25:30 · 昨天',
      '28:59 · 昨天',
      '05:00 · 今天',
      '26:00 · 今天',
      '05:00 · 明天'
    ])
  })

  it('同刻放送都在节点左侧，未知和无效时间不进入时间轴', () => {
    const list = week()
    list[0].items = [show(1, '1200'), show(2, '1200'), show(3, '1260'), show(4), show(5, '1201')]
    const items = getTimeline(getBroadcastDays(list, false), 1)
    expect(items.map(item => item.time)).toEqual(['1200', '1200', '1201'])
    expect(getNowIndex(items, '1159')).toBe(0)
    expect(getNowIndex(items, '1200')).toBe(2)
    expect(getNowIndex(items, '1300')).toBe(3)
    expect(getNowIndex([], '1200')).toBe(0)
  })
})

describe('getTodayOffset', () => {
  it('今天没有放送时从明天开始，只有昨天或列表为空时回到起点', () => {
    const list = week()
    list[6].items = [show(1, '2100')]
    list[1].items = [show(2, '1200')]
    const items = getTimeline(getBroadcastDays(list, false), 1)
    expect(getTodayOffset(items)).toBe(STEP)
    expect(getTodayOffset(items.slice(0, 1))).toBe(0)
    expect(getTodayOffset([])).toBe(0)
  })
})

describe('getNowOffset', () => {
  it('定位至可视宽度的 35%，不足一屏或靠近两端时不越界', () => {
    expect(INSET + STEP * 8 - getNowOffset(8, 20, 400)).toBe(140)
    expect(getNowOffset(1, 2, 400)).toBe(0)
    expect(getNowOffset(0, 20, 400)).toBe(0)
    expect(getNowOffset(20, 20, 400)).toBe(INSET * 2 + STEP * 20 - 400)
  })
})
