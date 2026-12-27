/*
 * @Author: czy0729
 * @Date: 2024-06-20 17:35:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 每日放送操作: 布局与筛选切换 / 定位当前放送 / 换季数据缺失检查
 */
import { confirm, feedback, getTimestamp, info, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { D1, TEXT_MENU_FAVOR, TEXT_MENU_LAYOUT, TEXT_MENU_SPLIT } from '@constants'
import { calendarStore } from '@stores'
import {
  ITEM_HEIGHT,
  SECTION_HEIGHT,
  TEXT_LATE_NIGHT,
  TEXT_SINGLE_DAY,
  TEXT_UNKNOWN_ONAIR
} from '../ds'
import { getBroadcastNow, getBroadcastPage, getItemTime } from '../utils'
import Fetch from './fetch'

import type { ScrollToOffset } from '@components'
import type { ScrollTarget } from '../types'

/** 解析筛选菜单选中值（'全部' 或 '名称 (数量)' → 名称） */
const parseFilterValue = (value: string) => {
  if (value === '全部') return ''
  return value.split(' (')?.[0] || ''
}

export default class Action extends Fetch {
  /** 单日切页后待目标列表激活时消费的定位偏移 */
  _scrollTarget: ScrollTarget | null = null

  /** 消费指定单日页的待定位偏移 */
  consumeScrollTarget = (page: number) => {
    if (this._scrollTarget?.page !== page) return null
    const target = this._scrollTarget
    this._scrollTarget = null
    return target
  }

  /** 切换布局 */
  onSwitchLayout = () => {
    const layout = this.isList ? 'grid' : 'list'
    this.setState({
      layout
    })
    this.save()

    info(this.toolBar.find(item => item.startsWith(TEXT_MENU_LAYOUT)))
    feedback(true)

    t('每日放送.切换布局', {
      layout
    })
  }

  /** 切换类型 */
  onToggleType = () => {
    const type = this.state.type === 'all' ? 'collect' : 'all'
    this.setState({
      type
    })
    this.save()

    info(this.toolBar.find(item => item.startsWith(TEXT_MENU_FAVOR)))
    feedback(true)

    t('每日放送.切换类型', {
      type
    })
  }

  /** 切换展开 */
  onToggleExpand = () => {
    this.setState({
      expand: !this.state.expand
    })
    this.save()

    info(this.toolBar.find(item => item.startsWith(TEXT_UNKNOWN_ONAIR)))
    feedback(true)
  }

  /** 切换改编 */
  onAdapt = (adapt: string) => {
    const value = parseFilterValue(adapt)
    this.setState({
      adapt: value
    })

    t('每日放送.切换改编', {
      adapt: value
    })
  }

  /** 切换标签 */
  onTag = (tag: string) => {
    const value = parseFilterValue(tag)
    this.setState({
      tag: value
    })

    t('每日放送.切换标签', {
      tag: value
    })
  }

  /** 切换动画制作 */
  onOrigin = (origin: string) => {
    const value = parseFilterValue(origin)
    this.setState({
      origin: value
    })

    t('每日放送.切换动画制作', {
      origin: value
    })
  }

  /** 清除筛选 */
  onClear = () => {
    this.setState({
      adapt: '',
      tag: '',
      origin: ''
    })
  }

  /**
   * 换季后放送数据缺失检查
   * 新番全部没有放送时间数据时, 先静默重拉一次线上数据, 仍缺失则主动询问是否显示未知时间番剧
   */
  checkAirTimeMissing = async () => {
    if (this.state.expand || !this.isAirTimeMissing) return
    if (getTimestamp() - this.state._airTimeTiped <= D1) return

    await calendarStore.fetchOnAir(true)
    if (!this.isAirTimeMissing) return

    this.setState({
      _airTimeTiped: getTimestamp()
    })
    this.save()

    confirm(
      `当前大部分新番没有放送时间数据，可能因刚换季，线上与内置数据尚未同步\n是否显示${TEXT_UNKNOWN_ONAIR}？`,
      this.onToggleExpand,
      '提示'
    )
  }

  /** 切换平铺与单日横滑 */
  onToggleSingleDay = () => {
    const singleDay = !this.state.singleDay
    this.setState({ singleDay, page: -1 })
    this.save()
    info(singleDay ? '单日横滑' : '整周平铺')
    feedback(true)
  }

  /** 切换放送日 */
  onTabChange = (page: number) => {
    this.setState({ page })
  }

  /** 切换深夜时段 */
  onToggleLateNight = () => {
    const lateNight = !this.state.lateNight
    this.setState({ lateNight })
    this.save()
    info(lateNight ? '凌晨 5 点前归前一天，01:30 显示为 25:30' : '已恢复普通时间')
    feedback(true)
  }

  /** 定位当前放送 */
  onNavigate = (onScrollToOffset: ScrollToOffset) => {
    const { singleDay, lateNight } = this.state
    const { weekday, time } = getBroadcastNow(lateNight)
    const sections = this.sections
    const target = sections.findIndex(section => section.data[0].weekday.id === weekday)
    if (target < 0) return

    const items = sections[target].data[0].items
    let offset = 0
    if (!singleDay) {
      for (let i = 0; i < target; i += 1) {
        offset += sections[i].data[0].items.length * ITEM_HEIGHT + SECTION_HEIGHT
      }
    }
    const next = items.findIndex((item, index) => {
      const itemTime = getItemTime(item, index, items)
      return itemTime === '2359' || itemTime > time
    })
    offset += ((next < 0 ? items.length : next) - 1) * ITEM_HEIGHT
    const params = { animated: true, offset: Math.max(0, offset) }

    feedback(true)
    if (singleDay) {
      const page = getBroadcastPage(lateNight)
      if (!items.length) {
        if (page !== this.page) this.onTabChange(page)
        return
      }
      if (page !== this.page) {
        this._scrollTarget = { page, offset: params.offset }
        this.onTabChange(page)
        return
      }
      onScrollToOffset(params)
      return
    }

    onScrollToOffset(params)
  }

  /** 工具栏设置 */
  onToolBar = (title: string) => {
    if (title === TEXT_MENU_SPLIT) return
    if (title.startsWith(TEXT_SINGLE_DAY)) return this.onToggleSingleDay()
    if (title.startsWith(TEXT_LATE_NIGHT)) return this.onToggleLateNight()
    if (title.startsWith(TEXT_MENU_LAYOUT)) return this.onSwitchLayout()
    if (title.startsWith(TEXT_MENU_FAVOR)) return this.onToggleType()
    if (title.startsWith(TEXT_UNKNOWN_ONAIR)) return this.onToggleExpand()
  }

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
