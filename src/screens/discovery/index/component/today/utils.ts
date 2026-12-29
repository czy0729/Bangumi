/*
 * @Author: czy0729
 * @Date: 2026-12-29 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 *
 * 放送时间轴的数据分组与定位计算
 */
import { DAYS_PER_WEEK } from '../../../calendar/ds'
import { formatTime, getTime } from '../../../calendar/utils'
import { COVER_WIDTH } from '../cover/today/ds'

import type { Calendar, CalendarItem } from '@stores/calendar/types'

export const STEP = COVER_WIDTH + 12
export const INSET = 10
const DAYS = ['昨天', '今天', '明天']

export type TimelineItem = {
  data: CalendarItem
  label: string
  time: string
  day: number
}

/** 按放送日取完整的昨天、今天和明天 */
export function getTimeline(days: Calendar['list'], weekday: number) {
  const items: TimelineItem[] = []
  for (let day = -1; day <= 1; day++) {
    const index = (weekday - 1 + day + DAYS_PER_WEEK) % DAYS_PER_WEEK
    for (const data of days[index]?.items || []) {
      const time = getTime(data, data.id)
      if (time === '2359' || !/^([01]\d|2[0-8])[0-5]\d$/.test(time)) continue
      items.push({ data, day, time, label: `${formatTime(time)} · ${DAYS[day + 1]}` })
    }
  }
  return items.sort((a, b) => a.day - b.day || Number(a.time) - Number(b.time))
}

export function getNowIndex(items: TimelineItem[], time: string) {
  const next = items.findIndex(item => item.day > 0 || (item.day === 0 && item.time > time))
  return next === -1 ? items.length : next
}

export function getTodayOffset(items: TimelineItem[]) {
  const index = items.findIndex(item => item.day >= 0)
  return Math.max(0, index) * STEP
}

export function getNowOffset(nowIndex: number, count: number, width: number) {
  const max = INSET * 2 + count * STEP - width
  return Math.max(0, Math.min(max, Math.round(INSET + nowIndex * STEP - width * 0.35)))
}
