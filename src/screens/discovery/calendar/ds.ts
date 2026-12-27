/*
 * @Author: czy0729
 * @Date: 2022-07-26 04:31:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 页面常量: 布局 / 筛选类型 / 放送日 / 封面尺寸
 */
import { INIT_CALENDAR } from '@stores/calendar/init'
import { IMG_HEIGHT, IMG_WIDTH } from '@constants'

export const COMPONENT = 'Calendar'

/** 周一至周日的短文案 */
export const WEEKDAYS = INIT_CALENDAR.list.map(({ weekday }) => weekday.cn.replace('星期', '周'))

export const DAYS_PER_WEEK = WEEKDAYS.length

/** TabView 两侧保活页数 */
export const KEEP_DISTANCE = 1

export const LAYOUT_DS = [
  {
    key: 'list',
    title: '列表'
  },
  {
    key: 'grid',
    title: '网格'
  }
] as const

export const TYPE_DS = [
  {
    key: 'all',
    title: '全部'
  },
  {
    key: 'collect',
    title: '收藏'
  }
] as const

/** 菜单: 单日横滑开关 */
export const TEXT_SINGLE_DAY = '单日横滑'

/** 菜单: 未知时间番剧开关 */
export const TEXT_UNKNOWN_ONAIR = '未知时间番剧'

/** 菜单: 深夜时段开关 */
export const TEXT_LATE_NIGHT = '深夜时段'

/** 深夜放送切日时刻 */
export const DAY_START_HOUR = 5

/** 早上几点前需要显示前一日的放送 */
export const PREV_DAY_HOUR = 9

export const COVER_WIDTH = Math.floor(IMG_WIDTH * 1.1)

export const COVER_HEIGHT = Math.floor(IMG_HEIGHT * 1.1)

export const SECTION_HEIGHT = 36

export const ITEM_HEIGHT = COVER_HEIGHT + 24
