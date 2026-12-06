/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 17:00:00
 *
 * useInView: 提前渲染区域判定、只回调一次与 onLayout 测量
 */
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

jest.mock('@stores', () => ({
  _: { window: { height: 1000 } }
}))

import { act, renderHook } from '@testing-library/react-native'
import { useInView } from '../hooks'

/** preDistance = window.height * 0.5 */
const PRE_DISTANCE = 500

describe('useInView', () => {
  it('进入提前渲染区域时回调一次, 重渲染不重复触发', () => {
    const onShow = jest.fn()
    const { rerender } = renderHook((props: any) => useInView(props), {
      initialProps: { y: PRE_DISTANCE - 1, visibleBottom: 0, onShow }
    })

    expect(onShow).toHaveBeenCalledTimes(1)

    rerender({ y: PRE_DISTANCE - 1, visibleBottom: 0, onShow })
    expect(onShow).toHaveBeenCalledTimes(1)
  })

  it('y 恰好等于提前距离时也判定进入', () => {
    const onShow = jest.fn()
    renderHook(() => useInView({ y: PRE_DISTANCE, visibleBottom: 0, onShow }))

    expect(onShow).toHaveBeenCalledTimes(1)
  })

  it('未进入区域不回调, 滚动后触发', () => {
    const onShow = jest.fn()
    const { rerender } = renderHook((props: any) => useInView(props), {
      initialProps: { y: 1000, visibleBottom: 0, onShow }
    })

    expect(onShow).not.toHaveBeenCalled()

    rerender({ y: 1000, visibleBottom: 1000, onShow })
    expect(onShow).toHaveBeenCalledTimes(1)
  })

  it('visibleBottom 为 undefined 时不做判定', () => {
    const onShow = jest.fn()
    renderHook(() => useInView({ y: 0, visibleBottom: undefined, onShow }))

    expect(onShow).not.toHaveBeenCalled()
  })

  it('没有 y 时等 onLayout 测量后再判定', () => {
    const onShow = jest.fn()
    const { result } = renderHook(() => useInView({ visibleBottom: 1000, onShow }))

    expect(onShow).not.toHaveBeenCalled()

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 100 } }
      } as any)
    })

    expect(onShow).toHaveBeenCalledTimes(1)
  })
})
