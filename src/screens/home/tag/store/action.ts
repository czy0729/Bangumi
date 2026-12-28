/*
 * @Author: czy0729
 * @Date: 2024-06-03 07:50:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-22 12:00:00
 *
 * 操作: 排序 / 年月 / 公共标签筛选, 布局与工具栏切换
 */
import { action, observable } from 'mobx'
import { feedback, info, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import { MODEL_TAG_ORDERBY } from '@constants'
import Fetch from './fetch'
import { EXCLUDE_STATE } from './ds'

import type { ScrollToOffset } from '@components'
import type { TagOrderCn } from '@types'
import type { TagOptions } from '../types'

/** 长列表实例 (只用到滚动方法) */
type ListRef = { scrollToOffset: ScrollToOffset }

export default class Action extends Fetch {
  /** 长列表实例 */
  protected listRef: ListRef | null = null

  /** 收集长列表 ref, 卸载时置空 */
  forwardRef = (ref: ListRef | null) => {
    this.listRef = ref?.scrollToOffset ? ref : null
  }

  /** 重置滚动位置 (列表不重建, 直接回到顶部) */
  resetScrollView = () => {
    this.setState({
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })

    setTimeout(() => {
      const scrollToOffset = this.listRef?.scrollToOffset
      if (typeof scrollToOffset === 'function') {
        scrollToOffset({
          offset: 0,
          animated: false
        })
      }
    }, 0)
  }

  /** 排序选择 */
  onOrderSelect = (label: TagOrderCn) => {
    this.resetScrollView()
    this.setState({
      order: MODEL_TAG_ORDERBY.getValue(label)
    })
    this.fetchTag(true)
    // order 属于持久化字段, 需在 setState 之后保存
    this.save()

    t('用户标签.排序选择', {
      label
    })
  }

  /** 年选择 */
  onAirdateSelect = (airtime: string) => {
    this.resetScrollView()
    this.setState({
      airtime: airtime === '全部' ? '' : airtime,
      month: ''
    })
    this.fetchTag(true)

    t('用户标签.年选择', {
      airtime
    })
  }

  /** 月选择 */
  onMonthSelect = (month: string) => {
    const { airtime } = this.state
    if (airtime === '') {
      info('请先选择年')
      return
    }

    this.resetScrollView()
    this.setState({
      month: month === '全部' ? '' : month
    })
    this.fetchTag(true)

    t('用户标签.月选择', {
      month
    })
  }

  readonly pendingOptions = observable.box<Partial<TagOptions> | null>(null)
  private optionTimers = createTimerBag()

  onOpenOptions = () => {
    this.setState({ showOptions: true })
  }

  onCloseOptions = action(() => {
    this.flushOptions()
    this.setState({ showOptions: false })
  })

  setOption = action((key: keyof TagOptions, value: boolean) => {
    if (!this.state.showOptions) return
    const pending = this.pendingOptions.get()
    if ((pending?.[key] ?? this.state[key]) === value) return
    if (key === 'meta' && value && !this.state.meta && !this.tag.meta) {
      info('此标签不是公共标签')
      return
    }

    const next = { ...pending }
    if (value === this.state[key]) delete next[key]
    else next[key] = value
    this.optionTimers.clear()
    this.pendingOptions.set(Object.keys(next).length ? next : null)
    feedback(true)
  })

  /** 浏览设置即时生效, 公共标签收起后查询 */
  scheduleOptions = (pending: Partial<TagOptions>) => {
    if (pending !== this.pendingOptions.get()) return
    const { meta, ...live } = pending
    if (!Object.keys(live).length) return
    this.optionTimers.after(
      40,
      action(() => {
        if (pending !== this.pendingOptions.get()) return
        this.pendingOptions.set(meta === undefined ? null : { meta })
        this.commitOptions(live)
      }),
      'options'
    )
  }

  private commitOptions = (options: Partial<TagOptions>) => {
    this.setState(options)
    const { list, fixed, collected } = options
    if (list !== undefined || fixed !== undefined || collected !== undefined) this.save()
    if (list !== undefined) t('用户标签.切换布局', { list })
  }

  flushOptions = action((refresh: boolean = true) => {
    this.optionTimers.clear()
    const pending = this.pendingOptions.get()
    if (!pending) return
    this.pendingOptions.set(null)
    this.commitOptions(pending)
    if (!refresh || pending.meta === undefined) return

    this.resetScrollView()
    this.fetchTag(true)
    t('用户标签.公共标签', { meta: pending.meta })
  })

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
