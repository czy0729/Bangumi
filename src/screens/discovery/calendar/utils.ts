/*
 * @Author: czy0729
 * @Date: 2023-03-13 15:59:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 放送日分组与时间计算
 */
import { ON_AIR } from '@stores/calendar/onair'
import { desc } from '@utils/utils/sort'
import { DAY_START_HOUR, DAYS_PER_WEEK, PREV_DAY_HOUR, WEEKDAYS } from './ds'

import type { Calendar, CalendarItem } from '@stores/calendar/types'
import type { SubjectId } from '@types'
import type { DateRoute } from './types'

/** 是否需要显示前一日的放送（早上 9 点前） */
export function getShowPrevDay() {
  return new Date().getHours() < PREV_DAY_HOUR
}

/** 当前放送日（周一到周日 1–7）与 HHmm 时刻，开启深夜时凌晨归前一天 */
export function getBroadcastNow(lateNight: boolean, now: Date = new Date()) {
  const day = now.getDay() || 7
  const hour = now.getHours()
  const previous = lateNight && hour < DAY_START_HOUR
  return {
    weekday: previous ? day - 1 || 7 : day,
    time: String((hour + (previous ? 24 : 0)) * 100 + now.getMinutes()).padStart(4, '0')
  }
}

/** 当前放送日对应的单日页下标（周一凌晨的深夜放送仍在上周日） */
export function getBroadcastPage(lateNight: boolean, now: Date = new Date()) {
  const today = DAYS_PER_WEEK + (now.getDay() || DAYS_PER_WEEK) - 1
  return lateNight && now.getHours() < DAY_START_HOUR ? today - 1 : today
}

/** 是否非本周页面（前后一周按本周节目表推算） */
export function isEstimatedPage(page: number) {
  return page < DAYS_PER_WEEK || page >= DAYS_PER_WEEK * 2
}

/** 本周一的本地时间戳 */
export function getWeekStart(now: Date = new Date()) {
  const monday = new Date(now)
  monday.setHours(12, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() || DAYS_PER_WEEK) - 1))
  return monday.getTime()
}

/** 生成本周及前后各一周的日期路由 */
export function getDateRoutes(weekStart: number): DateRoute[] {
  return Array.from({ length: DAYS_PER_WEEK * 3 }, (_, page) => {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + page - DAYS_PER_WEEK)
    const title = WEEKDAYS[page % DAYS_PER_WEEK]
    const monthDay = `${date.getMonth() + 1}-${date.getDate()}`
    return {
      key: String(date.getTime()),
      title,
      monthDay,
      page,
      accessibilityLabel: `${monthDay} ${title}`
    }
  })
}

/** 返回条目副本并按深夜时段调整分组、显示时间与排序 */
export function getBroadcastDays(list: Calendar['list'], lateNight: boolean) {
  if (!lateNight) {
    return list.map(({ weekday, items }) => ({
      weekday,
      items: [...items].sort((a, b) => desc(getTime(a), getTime(b)))
    }))
  }

  const days: Calendar['list'] = list.map(({ weekday }) => ({ weekday, items: [] }))
  list.forEach(({ items }, index) => {
    items.forEach(item => {
      const time = getTime(item, item.id)
      if (Number(time) < DAY_START_HOUR * 100) {
        const previous = index === 0 ? days.length - 1 : index - 1
        days[previous].items.push({ ...item, timeLocal: String(2400 + Number(time)) })
      } else {
        days[index].items.push(item)
      }
    })
  })

  const sortTime = (item: CalendarItem) => {
    const time = getTime(item, item.id)
    return time === '2359' ? 9999 : Number(time)
  }
  days.forEach(({ items }) => items.sort((a, b) => sortTime(a) - sortTime(b)))
  return days
}

/** 放送时间 2359 → '23:59', 未知时间返回空串 */
export function formatTime(time?: string) {
  if (!time || time === '2359') return ''
  return `${time.slice(0, 2)}:${time.slice(2)}`
}

/** 条目放送时间（本地时间优先, 未知为 2359） */
export function getTime(
  item?: Pick<CalendarItem, 'timeLocal' | 'timeCN' | 'timeJP'>,
  subjectId?: SubjectId
) {
  return String(
    item?.timeLocal || item?.timeCN || item?.timeJP || ON_AIR[subjectId]?.timeCN || '2359'
  )
}

/** 如果存在多个同一时间放送的条目, 只在第一个条目显示时间 */
export function getItemTime(item: CalendarItem, index: number, items: CalendarItem[]) {
  let time = getTime(item, item.id)
  if (index > 0 && time === '2359' && getTime(items[index - 1], item.id) === time) time = ''
  return time
}
