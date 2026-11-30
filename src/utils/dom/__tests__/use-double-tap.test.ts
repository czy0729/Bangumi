/*
 * @Author: czy0729
 * @Date: 2026-11-30 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 09:00:00
 *
 * 双击钩子: 阈值内第二次触摸触发回调
 */
import { act, renderHook } from '@testing-library/react-native'
import { useDoubleTap } from '../index'

describe('useDoubleTap', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers()
    })
    jest.useRealTimers()
  })

  it('阈值内第二次触摸触发一次回调', () => {
    const callback = jest.fn()
    const { result } = renderHook(() => useDoubleTap(callback))

    act(() => {
      result.current()
      result.current()
    })

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('超过阈值重新计数, 不触发回调', () => {
    const callback = jest.fn()
    const { result } = renderHook(() => useDoubleTap(callback))

    act(() => {
      result.current()
      jest.advanceTimersByTime(400)
    })
    act(() => {
      result.current()
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('触发后状态重置, 可再次双击', () => {
    const callback = jest.fn()
    const { result } = renderHook(() => useDoubleTap(callback))

    act(() => {
      result.current()
      result.current()
    })
    act(() => {
      result.current()
      result.current()
    })

    expect(callback).toHaveBeenCalledTimes(2)
  })
})
