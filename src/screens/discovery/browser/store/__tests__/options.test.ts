/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 索引浏览设置提交与撤销
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('@stores', () => ({ _: { window: { height: 667 } } }))
jest.mock('@constants', () => ({ MODEL_SUBJECT_TYPE: { getLabel: () => 'anime' } }))
jest.mock('@utils', () => ({ feedback: jest.fn(), updateVisibleBottom: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))

import ScreenBrowser from '../index'
import { STATE } from '../ds'

function setup() {
  const state = { ...STATE, airtime: 2024, month: 5 }
  const $ = Object.assign(new ScreenBrowser(), {
    state,
    setState: (patch: Partial<typeof STATE>) => Object.assign(state, patch),
    save: jest.fn(),
    fetchBrowser: jest.fn()
  })
  $.onOpenOptions()
  return $
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

it('合并布局和开关，不重置年月或重新查询', () => {
  const $ = setup()
  $.setOption('layout', 'grid')
  $.setOption('fixed', true)
  $.setOption('collected', false)
  $.scheduleOptions($.pendingOptions.get()!)
  expect($.state.layout).toBe('list')
  jest.advanceTimersByTime(40)
  expect($.state).toMatchObject({
    layout: 'grid',
    fixed: true,
    collected: false,
    airtime: 2024,
    month: 5
  })
  $.onCloseOptions()
  expect($.save).toHaveBeenCalledTimes(1)
  expect($.fetchBrowser).not.toHaveBeenCalled()
})

it('撤销布局后卸载只保存剩余设置', () => {
  const $ = setup()
  $.setOption('layout', 'grid')
  $.scheduleOptions($.pendingOptions.get()!)
  $.setOption('layout', 'list')
  expect($.pendingOptions.get()).toBeNull()
  $.setOption('fixed', true)
  $.unmount()
  jest.runAllTimers()
  expect($.state).toMatchObject({ layout: 'list', fixed: true, showOptions: false })
  expect($.save).toHaveBeenCalledTimes(1)
})
