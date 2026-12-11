/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:47:02
 *
 * useInView: y 直接使用, 无 y 时通过 onLayout 测量
 */
import React from 'react'
import { observable } from 'mobx'
import { useInView } from '../hooks'

// 用 react-test-renderer 手写最小 harness; 该包无 TS 类型, requireActual 返回 any 规避
const TestRenderer = jest.requireActual('react-test-renderer')

// React 19 要求显式声明 act 测试环境, 否则 act 内状态更新不生效
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

function renderHook<T>(useHook: () => T) {
  const result = { current: undefined as T }

  function Probe() {
    result.current = useHook()

    return null
  }

  TestRenderer.act(() => {
    TestRenderer.create(React.createElement(Probe))
  })

  return result
}

function act(fn: () => void) {
  TestRenderer.act(fn)
}

describe('useInView', () => {
  it('有 y 时直接作为 currentY', () => {
    const result = renderHook(() => useInView({ y: 320 }))

    expect(result.current.currentY).toBe(320)
  })

  it('没有 y 时先为空, onLayout 后按测量值判定', () => {
    const state = observable({ visibleBottom: 100 })
    const result = renderHook(() => useInView({ state }))

    expect(result.current.currentY).toBeUndefined()
    expect(result.current.shown).toBe(false)

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 50 } }
      } as any)
    })

    expect(result.current.shown).toBe(true)
  })

  it('测量本身不引起重渲染', () => {
    const state = observable({ visibleBottom: 0 })
    let renders = 0
    const result = renderHook(() => {
      renders += 1

      return useInView({ state })
    })

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 1000 } }
      } as any)
    })

    expect(result.current.shown).toBe(false)
    expect(renders).toBe(1)
  })

  it('visibleBottom 越线后 shown 变为 true, 未越线不展示', () => {
    const state = observable({ visibleBottom: 0 })
    const result = renderHook(() => useInView({ y: 1000, state }))

    expect(result.current.shown).toBe(false)

    act(() => {
      state.visibleBottom = 600
    })
    expect(result.current.shown).toBe(false)

    act(() => {
      state.visibleBottom = 1000
    })
    expect(result.current.shown).toBe(true)
  })

  it('初始已越线时直接展示', () => {
    const state = observable({ visibleBottom: 1000 })
    const result = renderHook(() => useInView({ y: 1000, state }))

    expect(result.current.shown).toBe(true)
  })

  it('无 y 时先测量, 再随 visibleBottom 越线展示', () => {
    const state = observable({ visibleBottom: 0 })
    const result = renderHook(() => useInView({ state }))

    expect(result.current.shown).toBe(false)

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 1000 } }
      } as any)
    })
    act(() => {
      state.visibleBottom = 1000
    })

    expect(result.current.shown).toBe(true)
  })

  it('开启调试覆盖层时 currentY 随测量更新', () => {
    const result = renderHook(() => useInView({ log: true }))

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 42 } }
      } as any)
    })

    expect(result.current.currentY).toBe(42)
  })

  it('透传外部 onLayout', () => {
    const onLayout = jest.fn()
    const result = renderHook(() => useInView({ onLayout }))

    act(() => {
      result.current.handleLayout({
        nativeEvent: { layout: { y: 42 } }
      } as any)
    })

    expect(onLayout).toHaveBeenCalledTimes(1)
  })
})
