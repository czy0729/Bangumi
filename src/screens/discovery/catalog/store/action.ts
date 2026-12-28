/*
 * @Author: czy0729
 * @Date: 2024-07-29 14:00:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 目录操作: 列表类型与筛选切换 / 翻页 / 工具栏锁定
 */
import { action, observable } from 'mobx'
import { feedback, info, updateVisibleBottom } from '@utils'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import Fetch from './fetch'
import { EXCLUDE_STATE } from './ds'

import type { PaginationProps } from '@components'
import type { FixedStateKey, FilterStateKey, TypeLabel } from '../types'
import type { STATE } from './ds'

type FixedOptions = Partial<Pick<typeof STATE, FixedStateKey>>

export default class Action extends Fetch {
  /** 显示列表 */
  onShow = () => {
    setTimeout(() => {
      this.setState({
        show: true
      })
      this.save()
    }, 400)
  }

  /** 切换类型 */
  onToggleType = async (label: TypeLabel) => {
    if (label) {
      const { type } = this.state
      if (label === '最新' && type === '') return
      if (label === '热门' && type === 'collect') return
      if (label === '整合' && type === 'advance') return
    }

    this.setState({
      type: label === '热门' ? 'collect' : label === '整合' ? 'advance' : '',
      page: 1,
      ipt: '1',
      show: false,
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })

    await this.fetchCatalog()
    this.setState({
      show: true
    })
    this.save()

    t('目录.切换类型', {
      type: label
    })
  }

  /** 上一页 */
  onPrev = () => {
    const { page } = this.state
    if (page === 1) return

    const value = page - 1
    this.setState({
      page: value,
      show: false,
      ipt: String(value),
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })
    this.fetchCatalog()
    this.onShow()

    t('目录.上一页', {
      page: value
    })
  }

  /** 下一页 */
  onNext = () => {
    const { page } = this.state
    const value = page + 1
    this.setState({
      page: value,
      show: false,
      ipt: String(value),
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })
    this.fetchCatalog()
    this.onShow()

    t('目录.下一页', {
      page: value
    })
  }

  /** 页码输入框变化 */
  onChange: PaginationProps['onChange'] = ({ nativeEvent }) => {
    this.setState({
      ipt: nativeEvent.text
    })
  }

  /** 高级筛选 */
  onFilterChange = (key: FilterStateKey, value: string) => {
    this.setState({
      page: 1,
      show: false,
      ipt: '1',
      [key]: value,
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })
    this.onShow()
    this.fetchCatalog()

    t('目录.高级筛选', {
      value: `${key}|${value}`
    })
  }

  readonly pendingKeyword = observable.box<string | null>(null)
  readonly pendingFixed = observable.box<FixedOptions | null>(null)
  private optionTimers = createTimerBag()

  onOpenOptions = () => {
    this.setState({ showOptions: true })
  }

  onCloseOptions = action(() => {
    this.flushOptions()
    this.setState({ showOptions: false })
  })

  setKeyword = action((value: string) => {
    const { showOptions, type, filterKey } = this.state
    if (!showOptions || type !== 'advance') return
    if ((this.pendingKeyword.get() ?? filterKey) === value) return
    this.pendingKeyword.set(value === filterKey ? null : value)
    feedback(true)
  })

  setFixed = action((key: FixedStateKey, value: boolean) => {
    if (!this.state.showOptions) return
    const pending = this.pendingFixed.get()
    if ((pending?.[key] ?? this.state[key]) === value) return
    const next = { ...pending }
    if (value === this.state[key]) delete next[key]
    else next[key] = value
    this.optionTimers.clear()
    this.pendingFixed.set(Object.keys(next).length ? next : null)
    feedback(true)
  })

  scheduleFixed = (pending: FixedOptions) => {
    if (pending !== this.pendingFixed.get()) return
    this.optionTimers.after(
      40,
      action(() => {
        if (pending === this.pendingFixed.get()) this.commitFixed()
      }),
      'fixed'
    )
  }

  private commitFixed = (save: boolean = true) => {
    const pending = this.pendingFixed.get()
    if (!pending) return
    this.pendingFixed.set(null)
    this.setState(pending)
    if (save) this.save()
    for (const [key, value] of Object.entries(pending)) {
      t('目录.切换锁定', { value: `${key}|${value}` })
    }
  }

  flushOptions = action((refresh: boolean = true) => {
    this.optionTimers.clear()
    const keyword = this.pendingKeyword.get()
    this.pendingKeyword.set(null)
    if (keyword === null || this.state.type !== 'advance' || keyword === this.state.filterKey) {
      this.commitFixed()
      return
    }

    this.commitFixed(false)
    if (refresh) {
      this.onFilterChange('filterKey', keyword)
      this.save()
    } else {
      this.setState({ filterKey: keyword, page: 1, ipt: '1' })
      this.save()
    }
  })

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)

  /** 页码跳转 */
  doSearch = () => {
    const { ipt } = this.state
    const value = ipt === '' ? 1 : parseInt(ipt)
    if (value < 1) {
      info('请输入正确页码')
      return
    }

    this.setState({
      page: value,
      show: false,
      ipt: String(value),
      visibleBottom: EXCLUDE_STATE.visibleBottom
    })
    this.fetchCatalog()
    this.onShow()

    t('目录.页码跳转', {
      page: value
    })
  }
}
