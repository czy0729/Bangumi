/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { act, renderHook } from '@testing-library/react-native'
import { uiStore } from '@stores'
import { REFRESH_STATE } from '../../list-view/ds'
import { useRefreshState } from '../hooks/useRefreshState'
import { useScrollProtection } from '../hooks/useScrollProtection'

import type { ScrollEvent } from '../../scroll-view/types'
import type { ScrollOptions } from '../types'

jest.mock('@utils/hooks/useActive', () => () => true)
jest.mock('@constants', () => ({ WEB: false }))
jest.mock('@utils/dev', () => ({ logger: {} }))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))

const data = { list: [1], pagination: { page: 1, pageTotal: 3 }, _loaded: 1 }

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})

afterEach(() => {
  jest.useRealTimers()
})

it('同一时间戳下按条数和页码同步空态与末页', () => {
  const { result, rerender } = renderHook(
    (value: typeof data) => useRefreshState<number>({ data: value }),
    { initialProps: data }
  )
  expect(result.current.state).toBe(REFRESH_STATE.Idle)
  rerender({ ...data, list: [] })
  expect(result.current.state).toBe(REFRESH_STATE.EmptyData)
  rerender({ ...data, pagination: { page: 3, pageTotal: 3 } })
  expect(result.current.state).toBe(REFRESH_STATE.NoMoreData)
})

it('上拉等待期间切换数据源或卸载会取消翻页', async () => {
  const onFooterRefresh = jest.fn()
  const { result, rerender, unmount } = renderHook(
    (itemHeightKey: number) => useRefreshState<number>({ data, itemHeightKey, onFooterRefresh }),
    { initialProps: 1 }
  )
  act(() => {
    void result.current.loadMore()
  })
  rerender(2)
  expect(result.current.state).toBe(REFRESH_STATE.Idle)
  act(() => {
    void result.current.loadMore()
  })
  unmount()
  await act(async () => {
    jest.advanceTimersByTime(640)
  })
  expect(onFooterRefresh).not.toHaveBeenCalled()
})

it('上拉立即显示加载，延迟执行且同页去重，失败后允许手动重试', async () => {
  let reject: () => void
  const onFooterRefresh = jest.fn().mockImplementationOnce(
    () =>
      new Promise((_, fail) => {
        reject = fail
      })
  )
  const { result } = renderHook(() => useRefreshState<number>({ data, onFooterRefresh }))
  act(() => {
    void result.current.loadMore()
    void result.current.loadMore()
  })
  expect(result.current.state).toBe(REFRESH_STATE.FooterRefreshing)
  await act(async () => {
    jest.advanceTimersByTime(639)
  })
  expect(onFooterRefresh).not.toHaveBeenCalled()
  await act(async () => {
    jest.advanceTimersByTime(1)
  })
  expect(onFooterRefresh).toHaveBeenCalledTimes(1)
  expect(result.current.state).toBe(REFRESH_STATE.FooterRefreshing)
  await act(async () => reject())
  expect(result.current.state).toBe(REFRESH_STATE.Failure)
  await act(async () => {
    await result.current.loadMore()
    await result.current.retry()
    await result.current.loadMore()
  })
  expect(onFooterRefresh).toHaveBeenCalledTimes(2)
  expect(result.current.state).toBe(REFRESH_STATE.Idle)
})

it('刷新超时隐藏指示器但不解锁，旧数据源的迟到回调不能解开新请求', async () => {
  let finish: () => void
  const onHeaderRefresh = jest.fn(
    () =>
      new Promise<void>(resolve => {
        finish = resolve
      })
  )
  const onFooterRefresh = jest.fn()
  const { result, rerender } = renderHook(
    (key: number) =>
      useRefreshState<number>({
        data,
        itemHeightKey: key,
        onHeaderRefresh,
        onFooterRefresh
      }),
    { initialProps: 1 }
  )
  act(() => {
    void result.current.refresh()
  })
  const finishFirst = finish
  expect(result.current.refreshing).toBe(true)
  act(() => jest.advanceTimersByTime(4000))
  expect(result.current.refreshing).toBe(false)
  await act(async () => result.current.loadMore())
  expect(onFooterRefresh).not.toHaveBeenCalled()
  rerender(2)
  act(() => {
    void result.current.refresh()
  })
  await act(async () => finishFirst())
  expect(result.current.refreshing).toBe(true)
  await act(async () => finish())
  expect(result.current.refreshing).toBe(false)
})

it('头部刷新成功重建高度缓存，后续无关数据更新不重复重建', async () => {
  const onHeaderRefresh = jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true)
  const { result, rerender } = renderHook(
    (value: typeof data) => useRefreshState<number>({ data: value, onHeaderRefresh }),
    { initialProps: data }
  )
  await act(async () => result.current.refresh())
  rerender({ ...data, list: [2] })
  expect(result.current.generation).toBe(0)
  await act(async () => result.current.refresh())
  expect(result.current.generation).toBe(1)
  rerender({ ...data, list: [3] })
  expect(result.current.generation).toBe(1)
  rerender({ ...data, list: [3, 4], pagination: { page: 2, pageTotal: 3 } })
  expect(result.current.generation).toBe(1)
})

it('透传非函数滚动处理器，不尝试调用事件对象', () => {
  const handler = { __animated: true } as unknown as NonNullable<ScrollOptions['onScroll']>
  const { result } = renderHook(() =>
    useScrollProtection(
      {
        onScroll: handler,
        onScrollBeginDrag: handler,
        onScrollEndDrag: handler,
        onMomentumScrollBegin: handler,
        onMomentumScrollEnd: handler
      },
      jest.fn()
    )
  )
  expect(result.current.onScroll).toBe(handler)
  expect(result.current.onScrollBeginDrag).toBe(handler)
  expect(result.current.onScrollEndDrag).toBe(handler)
  expect(result.current.onMomentumScrollBegin).toBe(handler)
  expect(result.current.onMomentumScrollEnd).toBe(handler)
})

it('主动定位不锁点击，惯性接管释放计时，卸载只释放自己的锁', () => {
  const event = (x: number) => ({ nativeEvent: { contentOffset: { x, y: 0 } } } as ScrollEvent)
  const setup = () => renderHook(() => useScrollProtection({ horizontal: true }, jest.fn()))
  const a = setup()
  const b = setup()
  const set = uiStore.setScrolling as jest.Mock
  a.result.current.onScroll(event(90))
  expect(set).not.toHaveBeenCalled()
  for (const { result } of [a, b]) {
    result.current.onScrollBeginDrag(event(0))
    result.current.onScroll(event(30))
  }
  a.result.current.onScrollEndDrag(event(50))
  a.result.current.onMomentumScrollBegin(event(51))
  act(() => jest.advanceTimersByTime(200))
  expect(set).toHaveBeenCalledTimes(2)
  const [[, first], [, second]] = set.mock.calls
  expect(first).not.toBe(second)
  b.unmount()
  expect(set).toHaveBeenLastCalledWith(false, second)
  a.result.current.onScroll(event(120))
  act(() => jest.advanceTimersByTime(300))
  expect(set).toHaveBeenLastCalledWith(false, first)
})
