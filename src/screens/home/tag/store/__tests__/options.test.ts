/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 标签设置的即时提交与收起查询
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('@stores', () => ({ _: { window: { height: 667 } } }))
jest.mock('@constants', () => ({ MODEL_TAG_ORDERBY: { getValue: () => 'collects' } }))
jest.mock('@utils', () => ({ feedback: jest.fn(), info: jest.fn(), updateVisibleBottom: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))

import { info } from '@utils'
import { t } from '@utils/fetch'
import ScreenTag from '../index'
import { STATE } from '../ds'

function createStore(meta: boolean = false, available: boolean = true) {
  const state = { ...STATE, meta }
  const $ = Object.assign(new ScreenTag(), {
    state,
    tag: { meta: available },
    setState: (patch: Partial<typeof STATE>) => Object.assign(state, patch),
    save: jest.fn(),
    resetScrollView: jest.fn(),
    fetchTag: jest.fn()
  })
  $.onOpenOptions()
  return $
}

describe('标签设置', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.clearAllMocks()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('浏览设置合并保存, 公共标签收起时只查询并回顶一次', () => {
    const $ = createStore()
    $.setOption('meta', true)
    $.setOption('list', false)
    $.setOption('fixed', true)
    $.setOption('collected', false)
    $.scheduleOptions($.pendingOptions.get()!)
    jest.advanceTimersByTime(40)
    expect($.state).toMatchObject({ list: false, fixed: true, collected: false, meta: false })
    expect($.pendingOptions.get()).toEqual({ meta: true })
    expect($.fetchTag).not.toHaveBeenCalled()
    expect($.resetScrollView).not.toHaveBeenCalled()
    $.onCloseOptions()
    $.onCloseOptions()
    expect($.save).toHaveBeenCalledTimes(1)
    expect($.fetchTag).toHaveBeenCalledTimes(1)
    expect($.fetchTag).toHaveBeenCalledWith(true)
    expect($.resetScrollView).toHaveBeenCalledTimes(1)
    expect($.state.meta).toBe(true)
    expect(t).toHaveBeenCalledWith('用户标签.切换布局', { list: false })
    expect(t).toHaveBeenCalledWith('用户标签.公共标签', { meta: true })
  })

  it('重选不写入, 撤销最后一项后不刷新也不保存', () => {
    const $ = createStore()
    $.setOption('meta', true)
    const pending = $.pendingOptions.get()
    $.setOption('meta', true)
    expect($.pendingOptions.get()).toBe(pending)
    $.setOption('meta', false)
    expect($.pendingOptions.get()).toBeNull()
    $.onCloseOptions()
    expect($.fetchTag).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })

  it('公共标签标记缺失时仍能重置为用户标签, 保留布局和年月', () => {
    const $ = createStore(true, false)
    $.setState({ airtime: '2025', month: '4' })
    $.setOption('list', false)
    $.setOption('meta', false)
    $.onCloseOptions()
    expect($.state).toMatchObject({ list: false, meta: false, airtime: '2025', month: '4' })
    expect($.fetchTag).toHaveBeenCalledTimes(1)
  })

  it('非公共标签不能开启公共筛选', () => {
    const $ = createStore(false, false)
    $.setOption('meta', true)
    expect(info).toHaveBeenCalledWith('此标签不是公共标签')
    expect($.pendingOptions.get()).toBeNull()
  })

  it('快速关闭重开后忽略旧批次, 只改布局不查询', () => {
    const $ = createStore()
    $.setOption('list', false)
    const pending = $.pendingOptions.get()!
    $.scheduleOptions(pending)
    $.onCloseOptions()
    $.setOption('meta', true)
    $.onOpenOptions()
    $.setOption('list', true)
    $.scheduleOptions($.pendingOptions.get()!)
    $.scheduleOptions(pending)
    jest.runAllTimers()
    $.onCloseOptions()
    expect($.state.list).toBe(true)
    expect($.save).toHaveBeenCalledTimes(2)
    expect($.fetchTag).not.toHaveBeenCalled()
  })

  it('卸载提交剩余设置并取消定时任务, 不查询不回顶', () => {
    const $ = createStore()
    $.setOption('fixed', true)
    $.setOption('meta', true)
    $.scheduleOptions($.pendingOptions.get()!)
    $.unmount()
    jest.runAllTimers()
    expect($.state).toMatchObject({ fixed: true, showOptions: false })
    expect($.pendingOptions.get()).toBeNull()
    expect($.save).toHaveBeenCalledTimes(1)
    expect($.fetchTag).not.toHaveBeenCalled()
    expect($.resetScrollView).not.toHaveBeenCalled()
  })

  it('未选年时拦截选月, 换年直接清空月份并查询', () => {
    const $ = createStore()
    $.onCloseOptions()
    $.onMonthSelect('4')
    expect(info).toHaveBeenCalledWith('请先选择年')
    expect($.fetchTag).not.toHaveBeenCalled()
    $.setState({ airtime: '2025', month: '4' })
    $.onAirdateSelect('2026')
    expect($.state).toMatchObject({ airtime: '2026', month: '' })
    expect($.fetchTag).toHaveBeenCalledTimes(1)
  })
})
