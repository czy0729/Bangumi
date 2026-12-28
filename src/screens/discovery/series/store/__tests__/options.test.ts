/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 关联系列设置提交时机
 */
jest.mock('../fetch', () => ({ __esModule: true, default: class {} }))
jest.mock('@stores', () => ({ _: { window: { height: 667 } } }))
jest.mock('@constants', () => ({ RANK_ANIME_FILTER: [] }))
jest.mock('@utils', () => ({ feedback: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))

import { t } from '@utils/fetch'
import ScreenSeries from '../index'
import { STATE } from '../ds'

function createStore() {
  const state = { ...STATE, airtime: '2020', sort: '评分', status: '在看', filter: 'TV' }
  const $ = Object.assign(new ScreenSeries(), {
    state,
    setState: (patch: Partial<typeof STATE>) => Object.assign(state, patch),
    save: jest.fn(),
    clearDelayTasks: jest.fn(),
    scrollToOffset: jest.fn()
  })
  $.onOpenOptions()
  return $
}

describe('关联系列设置', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.clearAllMocks()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('连续选年后重置, 收起时只保存最终年份且不回顶', () => {
    const $ = createStore()
    $.onAirtimeSelect('2024')
    $.onAirtimeSelect('全部')
    expect($.state.airtime).toBe('2020')
    $.onCloseOptions()
    expect($.state).toMatchObject({ airtime: '', sort: '评分', status: '在看', filter: 'TV' })
    expect($.save).toHaveBeenCalledTimes(1)
    expect($.scrollToOffset).not.toHaveBeenCalled()
    expect(t).toHaveBeenCalledWith('关联系列.年选择', { title: '全部' })
  })

  it('固定开关独立生效, 年份改回原值不额外保存', () => {
    const $ = createStore()
    $.onAirtimeSelect('2025')
    $.setFixed(false)
    $.scheduleFixed(false)
    jest.runAllTimers()
    expect($.state).toMatchObject({ fixed: false, airtime: '2020' })
    $.onAirtimeSelect('2020')
    $.onCloseOptions()
    expect($.save).toHaveBeenCalledTimes(1)
    expect(t).not.toHaveBeenCalled()
  })

  it('卸载合并保存待提交项并取消延迟回调', () => {
    const $ = createStore()
    $.setFixed(false)
    $.scheduleFixed(false)
    $.onAirtimeSelect('1998')
    $.unmount()
    jest.runAllTimers()
    expect($.state).toMatchObject({ fixed: false, airtime: '1998', showOptions: false })
    expect($.save).toHaveBeenCalledTimes(1)
  })
})
