/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 时光机头部与内层列表定位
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
jest.mock('@stores', () => ({ _: { parallaxImageHeight: 360 } }))

import { getRestoreOffset } from '../../nested-scroll/list/utils'
import Action from '../action'

function setup() {
  const state = { page: 1, showFilter: false }
  const store = Object.assign(new Action(), {
    state,
    setState: (patch: object) => Object.assign(state, patch),
    save: jest.fn(),
    fetchUserCollectionsNormal: jest.fn(),
    fetchIsNeedToEnd: jest.fn()
  })
  const header = jest.fn()
  const list = jest.fn()
  store.forwardHeaderRef(header)
  store.forwardRef({ scrollToOffset: list }, 1)
  return { store, state, header, list }
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

it('分页和搜索均吸顶并回到工具栏，刷新回顶则展开头部', () => {
  const { store, header, list } = setup()
  store.onPage(2)
  store.onToggleFilter()
  jest.runOnlyPendingTimers()
  store.onRefreshThenScrollTop()
  expect(header.mock.calls).toEqual([[true], [true], [false]])
  expect(list.mock.calls.map(([params]) => params.offset)).toEqual([0, 0, 0])
})

it('延迟展开搜索时不滚动已经切换的分类', () => {
  const { store, state, header, list } = setup()
  store.onToggleFilter()
  state.page = 2
  jest.runOnlyPendingTimers()
  expect(header).not.toHaveBeenCalled()
  expect(list).not.toHaveBeenCalled()
})

it('没有外层头部时仍按单列表折叠距离定位', () => {
  const { store, header, list } = setup()
  store.forwardHeaderRef(null)
  store.collapseRange = 240
  store.onPage(3)
  expect(header).not.toHaveBeenCalled()
  expect(list).toHaveBeenCalledWith({ offset: 240, animated: true })
})

it('列表分批填充时不越界，取消恢复后不再定位', () => {
  expect(getRestoreOffset(1200, 0, 900)).toBeUndefined()
  expect(getRestoreOffset(1200, 600, 400)).toBeUndefined()
  expect(getRestoreOffset(1200, 600, 900)).toBe(300)
  expect(getRestoreOffset(1200, 600, 2000)).toBe(1200)
  expect(getRestoreOffset(0, 600, 2100)).toBeUndefined()
})
