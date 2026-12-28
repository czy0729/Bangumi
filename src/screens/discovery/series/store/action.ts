/*
 * @Author: czy0729
 * @Date: 2024-11-30 19:35:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-30 23:12:51
 *
 * 关联系列交互: 工具栏筛选与分页加载
 */
import { action, observable, toJS } from 'mobx'
import { feedback } from '@utils'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import { SORT_DEFAULT } from '../ds'
import Fetch from './fetch'

import type { SubjectId } from '@types'

export default class Action extends Fetch {
  /** 配合 PaginationList 的下一页 */
  onPage = (list: (SubjectId | SubjectId[])[] = []) => {
    const subjectIds: SubjectId[] = []
    list.forEach(item => {
      const _item = toJS(item)
      if (Array.isArray(_item)) {
        subjectIds.push(..._item)
      } else {
        subjectIds.push(_item)
      }
    })

    this.fetchSubjects(subjectIds)
  }

  readonly pendingAirtime = observable.box<string | null>(null)
  readonly pendingFixed = observable.box<boolean | null>(null)
  private optionTimers = createTimerBag()

  onOpenOptions = () => {
    this.setState({ showOptions: true })
  }

  onCloseOptions = action(() => {
    this.flushOptions()
    this.setState({ showOptions: false })
  })

  setFixed = action((fixed: boolean) => {
    if (!this.state.showOptions || fixed === (this.pendingFixed.get() ?? this.state.fixed)) return
    this.optionTimers.clear()
    this.pendingFixed.set(fixed === this.state.fixed ? null : fixed)
    feedback(true)
  })

  scheduleFixed = (fixed: boolean) => {
    if (fixed !== this.pendingFixed.get()) return
    this.optionTimers.after(
      40,
      action(() => {
        if (fixed !== this.pendingFixed.get()) return
        this.pendingFixed.set(null)
        this.setState({ fixed })
        this.save()
      }),
      'fixed'
    )
  }

  flushOptions = action(() => {
    this.optionTimers.clear()
    const airtime = this.pendingAirtime.get()
    const fixed = this.pendingFixed.get()
    if (airtime === null && fixed === null) return
    this.pendingAirtime.set(null)
    this.pendingFixed.set(null)
    this.setState({
      ...(airtime !== null && { airtime }),
      ...(fixed !== null && { fixed })
    })
    this.save()
    if (airtime !== null) t('关联系列.年选择', { title: airtime || '全部' })
  })

  /** 排序选择 */
  onSortSelect = (title: string) => {
    const sort = title === SORT_DEFAULT ? '' : title
    if (sort !== this.state.sort) {
      this.setState({
        sort
      })
      this.save()

      // 排序变化会重置分页, 顺带把列表滚回顶部
      this.scrollToOffset?.({
        offset: 0,
        animated: false
      })
    }

    t('关联系列.排序选择', {
      title
    })
  }

  /** 类型选择 */
  onFilterSelect = (title: string) => {
    this.setState({
      filter: title === '全部' ? '' : title
    })
    this.save()

    t('关联系列.类型选择', {
      title
    })
  }

  /** 年选择 */
  onAirtimeSelect = action((title: string) => {
    if (!this.state.showOptions) return
    const airtime = title === '全部' ? '' : title
    if (airtime === (this.pendingAirtime.get() ?? this.state.airtime)) return
    this.pendingAirtime.set(airtime === this.state.airtime ? null : airtime)
    feedback(true)
  })

  /** 状态选择 */
  onStatusSelect = (title: string) => {
    this.setState({
      status: title === '全部' ? '' : title
    })
    this.save()

    t('关联系列.状态选择', {
      title
    })
  }

  /** 展开/收起系列组的子条目 */
  onExpand = (id: SubjectId) => {
    const { expand } = this.state
    this.setState({
      expand: expand.includes(id) ? expand.filter(item => item !== id) : [...expand, id]
    })
  }
}
