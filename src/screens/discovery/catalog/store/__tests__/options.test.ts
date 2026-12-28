/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录设置提交与查询时机
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('@stores', () => ({ _: { window: { height: 667 } } }))
jest.mock('@utils', () => ({ feedback: jest.fn(), updateVisibleBottom: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@utils/thirdParty/protobuf', () => ({ get: jest.fn() }))

import ScreenCatalog from '../index'
import { STATE } from '../ds'

function createStore() {
  const state = { ...STATE, page: 3, ipt: '3', filterKey: '自定义词' }
  const $ = Object.assign(new ScreenCatalog(), {
    state,
    setState: (patch: Partial<typeof STATE>) => Object.assign(state, patch),
    fetchCatalog: jest.fn(),
    save: jest.fn()
  })
  $.onOpenOptions()
  return $
}

describe('目录设置', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('连续选择后重置, 收起只按最终条件查询一次并回到首页', () => {
    const $ = createStore()
    $.setKeyword('动画')
    $.setKeyword(STATE.filterKey)
    expect($.fetchCatalog).not.toHaveBeenCalled()
    $.onCloseOptions()
    jest.runAllTimers()
    expect($.state).toMatchObject({ filterKey: '不限', filterYear: '近1年', page: 1, ipt: '1', show: true })
    expect($.fetchCatalog).toHaveBeenCalledTimes(1)
  })

  it('开关生效不提交关键字, 改回原词不刷新也不重置页码', () => {
    const $ = createStore()
    $.setKeyword('游戏')
    $.setFixed('fixedFilter', false)
    $.scheduleFixed($.pendingFixed.get()!)
    jest.runAllTimers()
    expect($.state).toMatchObject({ fixedFilter: false, filterKey: '自定义词' })
    $.setKeyword('自定义词')
    $.onCloseOptions()
    expect($.state.page).toBe(3)
    expect($.fetchCatalog).not.toHaveBeenCalled()
  })

  it('卸载合并保存关键字和开关, 不触发查询', () => {
    const $ = createStore()
    $.setKeyword('作品')
    $.setFixed('fixedPagination', false)
    $.scheduleFixed($.pendingFixed.get()!)
    $.unmount()
    jest.runAllTimers()
    expect($.state).toMatchObject({ filterKey: '作品', fixedPagination: false, page: 1 })
    expect($.save).toHaveBeenCalledTimes(1)
    expect($.fetchCatalog).not.toHaveBeenCalled()
  })
})
