/*
 * @Author: czy0729
 * @Date: 2022-07-26 00:57:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 20:00:00
 *
 * 每日放送页面类型
 */
import type { ListViewInstance } from '@components'
import type { Event, Scene } from '@components/tab-view/types'
import type { Calendar, CalendarItem } from '@stores/calendar/types'
import type { Override, WithNavigation } from '@types'
import type Store from './store'
import type { STATE } from './store/ds'

/** 放送设置 */
export type CalendarOptions = Pick<
  typeof STATE,
  'singleDay' | 'layout' | 'type' | 'expand' | 'lateNight'
>

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type SectionListCalendarItem = Override<
  CalendarItem,
  {
    index: number
  }
>

/** 分区数据条目（ListView renderItem 的 item 参数） */
export type SectionData = Override<
  Calendar['list'][number],
  {
    items: SectionListCalendarItem[]
  }
>

/** 收集长列表的 ref */
export type HandleForwardRef = (ref: ListViewInstance) => void

/** 放送列表属性 */
export type ListProps = {
  /** 单日页下标，平铺时省略 */
  page?: number

  /** 定位当前放送的列表 */
  forwardRef: HandleForwardRef

  /** 单日页内容就绪 */
  onContentSizeChange?: () => void
}

/** 单日横滑属性 */
export type TabsProps = Omit<ListProps, 'page'>

/** 单日日期路由 */
export type DateRoute = {
  /** 路由 key（日期时间戳） */
  key: string

  /** 星期文案 */
  title: string

  /** 月日文案（M-D） */
  monthDay: string

  /** 单日页下标 */
  page: number

  /** 无障碍文案 */
  accessibilityLabel: string
}

/** 待定位滚动目标 */
export type ScrollTarget = {
  /** 目标单日页下标 */
  page: number

  /** 目标偏移 */
  offset: number
}

/** 单日标签点击参数 */
export type DateTabPress = Scene<DateRoute> & Event
