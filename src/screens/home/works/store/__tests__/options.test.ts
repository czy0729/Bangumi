/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 人物作品浏览设置提交与撤销
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('@stores', () => ({ _: { window: { height: 667 } } }))
jest.mock('@constants', () => ({ MODEL_MONO_WORKS_ORDERBY: { getValue: () => 'date' } }))
jest.mock('@utils', () => ({ feedback: jest.fn(), updateVisibleBottom: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))

import { t } from '@utils/fetch'
import ScreenWorks from '../index'
import { STATE } from '../ds'

function createStore() {
  const state = { ...STATE, position: 'director' }
  const $ = Object.assign(new ScreenWorks(), {
    state,
    setState: (patch: Partial<typeof STATE>) => Object.assign(state, patch),
    save: jest.fn(),
    fetchMonoWorks: jest.fn()
  })
  $.onOpenOptions()
  return $
}

describe('作品设置', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.clearAllMocks()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('布局和开关合并生效, 保留职位且不重新查询', () => {
    const $ = createStore()
    $.setOption('list', false)
    $.setOption('fixed', true)
    $.setOption('collected', false)
    $.scheduleOptions($.pendingOptions.get()!)
    jest.advanceTimersByTime(40)
    expect($.state).toMatchObject({ list: false, fixed: true, collected: false, position: 'director' })
    $.onCloseOptions()
    expect($.save).toHaveBeenCalledTimes(1)
    expect($.fetchMonoWorks).not.toHaveBeenCalled()
    expect(t).toHaveBeenCalledWith('作品.切换布局', { list: false })
  })

  it('撤销布局后卸载只提交剩余开关, 旧定时器不重复保存', () => {
    const $ = createStore()
    $.setOption('list', false)
    $.scheduleOptions($.pendingOptions.get()!)
    $.setOption('list', true)
    expect($.pendingOptions.get()).toBeNull()
    $.setOption('fixed', true)
    $.scheduleOptions($.pendingOptions.get()!)
    $.unmount()
    jest.runAllTimers()
    expect($.state).toMatchObject({ list: true, fixed: true, showOptions: false })
    expect($.save).toHaveBeenCalledTimes(1)
    expect(t).not.toHaveBeenCalled()
  })
})
