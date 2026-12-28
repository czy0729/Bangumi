/*
 * @Author: czy0729
 * @Date: 2024-09-06 01:12:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-22 12:00:00
 *
 * 人物作品页面交互: 排序 / 筛选 / 布局
 */
import { action, observable } from 'mobx'
import { feedback, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import { MODEL_MONO_WORKS_ORDERBY } from '@constants'
import Fetch from './fetch'
import { EXCLUDE_STATE } from './ds'

import type { ScrollToOffset } from '@components'
import type { MonoFiltersItem } from '@stores/subject/types'
import type { WorksOptions } from '../types'

type ListRef = { scrollToOffset: ScrollToOffset }

export default class Action extends Fetch {
  protected listRef: ListRef | null = null

  /** 收集长列表 ref */
  forwardRef = (ref: ListRef | null) => {
    this.listRef = ref?.scrollToOffset ? ref : null
  }

  /** 回到列表顶部 */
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
  onOrderSelect = (label: string) => {
    this.resetScrollView()
    this.setState({
      order: MODEL_MONO_WORKS_ORDERBY.getValue(label)
    })
    this.fetchMonoWorks(true)
    this.save()

    t('作品.排序选择', {
      label
    })
  }

  /** 职位选择 */
  onFilterSelect = (label: string, data: MonoFiltersItem['data']) => {
    this.resetScrollView()

    const { value = '' } = data.find(item => item.title === label) || {}
    this.setState({
      position: value
    })
    this.fetchMonoWorks(true)
    this.save()

    t('作品.职位选择', {
      label: label.split(' ')[0]
    })
  }

  readonly pendingOptions = observable.box<Partial<WorksOptions> | null>(null)
  private optionTimers = createTimerBag()

  onOpenOptions = () => {
    this.setState({ showOptions: true })
  }

  onCloseOptions = action(() => {
    this.flushOptions()
    this.setState({ showOptions: false })
  })

  setOption = action((key: keyof WorksOptions, value: boolean) => {
    if (!this.state.showOptions) return
    const pending = this.pendingOptions.get()
    if ((pending?.[key] ?? this.state[key]) === value) return

    const next = { ...pending }
    if (value === this.state[key]) delete next[key]
    else next[key] = value
    this.optionTimers.clear()
    this.pendingOptions.set(Object.keys(next).length ? next : null)
    feedback(true)
  })

  scheduleOptions = (pending: Partial<WorksOptions>) => {
    if (pending !== this.pendingOptions.get()) return
    this.optionTimers.after(
      40,
      () => {
        if (pending === this.pendingOptions.get()) this.flushOptions()
      },
      'options'
    )
  }

  flushOptions = action(() => {
    this.optionTimers.clear()
    const pending = this.pendingOptions.get()
    if (!pending) return
    this.pendingOptions.set(null)
    this.setState(pending)
    this.save()
    if (pending.list !== undefined) t('作品.切换布局', { list: pending.list })
  })

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
