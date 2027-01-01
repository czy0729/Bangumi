/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 时光机布局与加载方式切换
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('../ds', () => ({ NAMESPACE: 'ScreenUser' }))
jest.mock('../../ds', () => ({ TABS: [] }))
jest.mock('@utils', () => ({
  debounce: jest.fn(),
  feedback: jest.fn(),
  updateVisibleBottom: jest.fn()
}))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@stores', () => ({
  systemStore: {
    setting: { userPagination: false, userList: true, userShowYear: true },
    switchSetting: jest.fn()
  }
}))

import { systemStore } from '@stores'
import Action from '../action'

function setup() {
  const state = { showOptions: false }
  const $ = Object.assign(new Action(), {
    state,
    setState: (patch: object) => Object.assign(state, patch),
    save: jest.fn(),
    fetchIsNeedRefreshToEnd: jest.fn()
  })
  const refreshOffset = jest.fn()
  $.onOpenOptions(refreshOffset)
  return { $, refreshOffset }
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})

afterEach(() => {
  jest.useRealTimers()
})

it('切换网格和年份只重置一次偏移，不刷新收藏', () => {
  const { $, refreshOffset } = setup()
  $.setOption('list', false)
  $.setOption('showYear', false)
  $.scheduleOptions($.pendingOptions.get()!)
  jest.advanceTimersByTime(40)
  $.onCloseOptions()
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userList')
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userShowYear')
  expect(systemStore.switchSetting).toHaveBeenCalledTimes(2)
  expect(refreshOffset).toHaveBeenCalledTimes(1)
  expect($.fetchIsNeedRefreshToEnd).not.toHaveBeenCalled()
})

it('分页撤销不刷新，关闭时只提交一次最终加载方式', () => {
  const { $ } = setup()
  $.setOption('userPagination', true)
  $.scheduleOptions($.pendingOptions.get()!)
  $.setOption('userPagination', false)
  jest.runAllTimers()
  expect(systemStore.switchSetting).not.toHaveBeenCalled()
  $.setOption('userPagination', true)
  $.onCloseOptions()
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userPagination')
  expect($.state.ipt).toBe('1')
  expect($.save).toHaveBeenCalledTimes(1)
  expect($.fetchIsNeedRefreshToEnd).toHaveBeenCalledTimes(1)
  expect($.state.showOptions).toBe(false)
})

it('布局预览不提前提交分页，收起时可撤销分页', () => {
  const { $ } = setup()
  $.setOption('userPagination', true)
  $.setOption('list', false)
  $.scheduleOptions($.pendingOptions.get()!)
  jest.advanceTimersByTime(40)
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userList')
  expect($.pendingOptions.get()).toEqual({ userPagination: true })
  $.setOption('userPagination', false)
  $.onCloseOptions()
  expect(systemStore.switchSetting).not.toHaveBeenCalledWith('userPagination')
  expect($.fetchIsNeedRefreshToEnd).not.toHaveBeenCalled()
})

it('卸载保留选择，不再定位或查询', () => {
  const { $, refreshOffset } = setup()
  $.setOption('list', false)
  $.setOption('userPagination', true)
  $.scheduleOptions($.pendingOptions.get()!)
  $.unmountOptions()
  jest.runAllTimers()
  expect($.state.showOptions).toBe(false)
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userList')
  expect(systemStore.switchSetting).toHaveBeenCalledWith('userPagination')
  expect($.fetchIsNeedRefreshToEnd).not.toHaveBeenCalled()
  expect(refreshOffset).not.toHaveBeenCalled()
})
