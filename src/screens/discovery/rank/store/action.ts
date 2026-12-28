/*
 * @Author: czy0729
 * @Date: 2024-05-24 10:14:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-29 06:18:42
 *
 * 排行榜操作: 筛选选择 / 翻页 / 工具栏与布局切换
 */
import { action, observable } from 'mobx'
import { feedback, info, updateVisibleBottom } from '@utils'
import { scrollToTop } from '@utils/dom'
import { t } from '@utils/fetch'
import { createTimerBag } from '@utils/throttle/timer'
import { MODEL_SUBJECT_TYPE, MODEL_TAG_ORDERBY } from '@constants'
import Fetch from './fetch'
import { DEFAULT_FILTERS, EXCLUDE_STATE } from './ds'
import { getPendingOptions, hasFilterChanges } from './utils'

import type { ScrollTo } from '@components'
import type { Airtime, Month, SubjectTypeCn, TagOrderCn } from '@types'
import type { RankOptions, RankType } from '../types'

/** 不依赖查询结果, 可延迟自动提交的选项 */
const LIVE_OPTIONS = ['list', 'fixed', 'fixedPagination', 'collected'] as const

/** 解析页码输入, 空或非法返回 0 */
function parsePage(text: string) {
  const _text = String(text).trim()
  if (!/^\d+$/.test(_text)) return 0

  const value = Number(_text)
  return Number.isSafeInteger(value) ? value : 0
}

function trackOptions(options: Partial<RankOptions>) {
  const { list, pagination, fixed, fixedPagination, collected } = options
  if (list !== undefined) t('排行榜.切换布局', { list })
  if (pagination !== undefined) t('排行榜.切换加载', { pagination })
  if (fixed !== undefined) t('排行榜.工具栏', { fixed })
  if (fixedPagination !== undefined) t('排行榜.工具栏', { fixedPagination })
  if (collected !== undefined) t('排行榜.工具栏', { collected })
}

export default class Action extends Fetch {
  /** 列表滚动引用 (由 ScrollView 注入) */
  scrollTo: ScrollTo

  /** 收集 ScrollView.scrollTo 引用 */
  forwardRef = (scrollTo: ScrollTo) => {
    if (scrollTo) this.scrollTo = scrollTo
  }

  /** 保存筛选状态, 可选重新请求, 并把列表滚回顶部 */
  refresh = async (refresh?: boolean) => {
    this.save()

    if (refresh) {
      if (!this.rank._loaded) {
        await this.fetchRank()
      } else {
        this.fetchRank()
      }
    }

    this.delay(() => {
      if (typeof this.scrollTo === 'function') {
        this.scrollTo({
          x: 0,
          y: 0,
          animated: false
        })
        return
      }

      scrollToTop(0, false)
    }, 0)
  }

  readonly pendingOptions = observable.box<Partial<RankOptions> | null>(null)
  private optionTimers = createTimerBag()

  onOpenOptions = () => {
    this.setState({ showOptions: true })
  }

  onCloseOptions = action(() => {
    this.flushOptions()
    this.setState({ showOptions: false })
  })

  setOptions = action((patch: Partial<RankOptions>) => {
    if (!this.state.showOptions) return
    const pending = this.pendingOptions.get()
    const next = getPendingOptions(this.state, pending, patch)
    if (next === pending) return
    this.optionTimers.clear()
    this.pendingOptions.set(next)
    feedback(true)
  })

  scheduleOptions = (pending: Partial<RankOptions>) => {
    if (pending !== this.pendingOptions.get()) return
    if (!LIVE_OPTIONS.some(key => pending[key] !== undefined)) return
    this.optionTimers.after(
      40,
      () => {
        if (pending === this.pendingOptions.get()) this.commitLiveOptions()
      },
      'options'
    )
  }

  /** 只提交布局与显示开关, 筛选与加载方式保留到收起时一并查询 */
  private commitLiveOptions = action(() => {
    const pending = this.pendingOptions.get()
    if (!pending) return
    const rest: Partial<RankOptions> = { ...pending }
    const live: Partial<RankOptions> = {}
    if (rest.list !== undefined) {
      live.list = rest.list
      delete rest.list
    }
    if (rest.fixed !== undefined) {
      live.fixed = rest.fixed
      delete rest.fixed
    }
    if (rest.fixedPagination !== undefined) {
      live.fixedPagination = rest.fixedPagination
      delete rest.fixedPagination
    }
    if (rest.collected !== undefined) {
      live.collected = rest.collected
      delete rest.collected
    }
    if (!Object.keys(live).length) return

    this.pendingOptions.set(Object.keys(rest).length ? rest : null)
    this.setState(live)
    this.save()
    trackOptions(live)
  })

  flushOptions = action((refresh: boolean = true) => {
    this.optionTimers.clear()
    const pending = this.pendingOptions.get()
    if (!pending) return
    this.pendingOptions.set(null)
    this.setState(pending)
    const filtered = hasFilterChanges(pending)
    if (filtered) this.onResetPage()
    if (!refresh) this.save()
    else if (filtered || pending.pagination !== undefined) this.refresh(true)
    else if (pending.list !== undefined) this.refresh()
    else this.save()

    trackOptions(pending)
  })

  /** 更新某类型页码 */
  setPage = (type: RankType, value: number) => {
    const { currentPage, ipt } = this.state
    this.setState({
      visibleBottom: EXCLUDE_STATE.visibleBottom,
      currentPage: {
        ...currentPage,
        [type]: value
      },
      ipt: {
        ...ipt,
        [type]: String(value)
      }
    })
  }

  onClearFilters = () => this.setOptions(DEFAULT_FILTERS)

  /** 类型选择 */
  onTypeSelect = (type: SubjectTypeCn) => {
    this.setState({
      type: MODEL_SUBJECT_TYPE.getLabel(type),
      ...DEFAULT_FILTERS
    })
    this.onResetPage()
    this.refresh(true)

    t('排行榜.类型选择', {
      type
    })
  }

  /** 排序选择 */
  onSortSelect = (sort: TagOrderCn) => {
    this.setState({
      sort: MODEL_TAG_ORDERBY.getValue(sort)
    })
    this.onResetPage()
    this.refresh(true)

    t('排行榜.排序选择', {
      sort
    })
  }

  /** 返回第一页 */
  onResetPage = () => {
    const { type } = this.state
    this.setPage(type, 1)
  }

  /** 年选择 */
  onAirdateSelect = (airtime: Airtime) => {
    this.setState({
      airtime,
      month: '全部'
    })
    this.onResetPage()
    this.refresh(true)

    t('排行榜.年选择', {
      airtime
    })
  }

  /** 月选择 */
  onMonthSelect = (month: Month) => {
    const { airtime } = this.state
    if (airtime === '全部') {
      info('请先选择年')
      return
    }

    this.setState({
      month
    })
    this.onResetPage()
    this.refresh(true)

    t('排行榜.月选择', {
      month
    })
  }

  /** 上一页 */
  onPrev = () => {
    const { currentPage, type } = this.state
    if (currentPage[type] === 1) return

    const value = currentPage[type] - 1
    this.setPage(type, value)
    this.refresh(true)

    t('排行榜.上一页', {
      type,
      page: value
    })
  }

  /** 下一页 */
  onNext = () => {
    const { currentPage, type } = this.state
    const value = currentPage[type] + 1
    this.setPage(type, value)
    this.refresh(true)

    t('排行榜.下一页', {
      type,
      page: value
    })
  }

  /** 输入框改变 (跳转由键盘提交或失焦触发) */
  onPaginationInputChange = ({ nativeEvent }: { nativeEvent: { text: string } }) => {
    const { type, ipt } = this.state
    this.setState({
      ipt: {
        ...ipt,
        [type]: nativeEvent.text
      }
    })
  }

  /** 页码跳转 */
  doSearch = () => {
    const { type, ipt } = this.state
    // 清空输入视为跳第 1 页
    const text = String(ipt[type] ?? '').trim()
    const value = text === '' ? 1 : parsePage(text)
    if (!value) {
      info('请输入正确页码')
      return
    }

    this.setPage(type, value)
    this.refresh(true)

    t('排行榜.页码跳转', {
      type,
      page: value
    })
  }

  /** 更新可视范围底部 y */
  onScroll = updateVisibleBottom.bind(this)
}
