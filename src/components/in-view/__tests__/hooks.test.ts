/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 17:00:00
 *
 * useInView: y 直接使用, 无 y 时通过 onLayout 测量
 */
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

jest.mock('@stores', () => ({
  _: { window: { height: 1000 } }
}))

import { observable } from 'mobx'
import { act, renderHook } from '@testing-library/react-native'
import { useInView } from '../hooks'

describe('useInView', () => {
  it('有 y 时直接作为 currentY', () => {
    const { result } = renderHook(() => useInView({ y: 320 }))

    expect(result.current.currentY).toBe(320)
  })

  it('没有 y 时先为空, onLayout 后写入测量值', () => {
    const { result } = renderHook(() => useInView({}))

    expect(result.current.currentY).toBeUndefined()

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 100 } }
      } as any)
    })

    expect(result.current.currentY).toBe(100)
  })

  it('visibleBottom 越线后 shown 变为 true, 未越线不展示', () => {
    const state = observable({ visibleBottom: 0 })
    const { result } = renderHook(() => useInView({ y: 1000, state }))

    expect(result.current.shown).toBe(false)

    act(() => {
      state.visibleBottom = 600
    })
    expect(result.current.shown).toBe(true)
  })

  it('初始已越线时直接展示', () => {
    const state = observable({ visibleBottom: 600 })
    const { result } = renderHook(() => useInView({ y: 1000, state }))

    expect(result.current.shown).toBe(true)
  })

  it('无 y 时先测量, 再随 visibleBottom 越线展示', () => {
    const state = observable({ visibleBottom: 0 })
    const { result } = renderHook(() => useInView({ state }))

    expect(result.current.shown).toBe(false)

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 1000 } }
      } as any)
    })
    act(() => {
      state.visibleBottom = 600
    })

    expect(result.current.shown).toBe(true)
  })

  it('透传外部 onLayout', () => {
    const onLayout = jest.fn()
    const { result } = renderHook(() => useInView({ onLayout }))

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 42 } }
      } as any)
    })

    expect(onLayout).toHaveBeenCalledTimes(1)
    expect(result.current.currentY).toBe(42)
  })
})
