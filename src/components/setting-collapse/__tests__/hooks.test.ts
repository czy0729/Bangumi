/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 关联设置展开生命周期
 */
import { act, renderHook } from '@testing-library/react-native'
import { isAnimationDisabled } from '@utils'
import { useSettingCollapse } from '../hooks'

import type { LayoutChangeEvent } from 'react-native'

jest.mock('@utils', () => ({
  isAnimationDisabled: jest.fn()
}))

function setup(expanded: boolean) {
  const hook = renderHook((next: boolean) => useSettingCollapse({ expanded: next }), {
    initialProps: expanded
  })
  const layout = (height: number) =>
    act(() => {
      hook.result.current.handleLayout?.({
        nativeEvent: { layout: { height } }
      } as LayoutChangeEvent)
    })
  return { ...hook, layout }
}

describe('useSettingCollapse', () => {
  beforeAll(() => {
    global.requestAnimationFrame = callback =>
      setTimeout(() => callback(Date.now()), 16) as unknown as number
    global.cancelAnimationFrame = id => clearTimeout(id)
  })

  beforeEach(() => {
    jest.useFakeTimers()
    jest.mocked(isAnimationDisabled).mockReset().mockReturnValue(false)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('初始展开直接按内容高度布局，不播放动画', () => {
    const { result, layout, rerender } = setup(true)
    expect(result.current.viewport.height).toBeNull()
    layout(120)
    expect(result.current.viewport.height).toBe(120)
    expect(result.current.viewport.opacity).toBe(1)
    rerender(true)
    expect(result.current.mounted).toBe(true)
  })

  it('从收起首次展开按同一条时间轴过渡高度、透明度和位移', () => {
    const { result, rerender, layout } = setup(false)
    expect(result.current.mounted).toBe(false)
    rerender(true)
    layout(120)
    expect(result.current.mounted).toBe(true)
    act(() => jest.advanceTimersByTime(20))
    expect(result.current.viewport.height).toBeGreaterThan(0)
    expect(result.current.viewport.height).toBeLessThan(120)
    expect(result.current.viewport.opacity).toBe(0)
    act(() => jest.advanceTimersByTime(300))
    expect(result.current.viewport.height).toBe(120)
    expect(result.current.viewport.opacity).toBe(1)
    expect(result.current.viewport.translateY).toBe(0)
  })

  it('收起动画完成才卸载，展开后再次收起可重新展开', () => {
    const { result, rerender, layout } = setup(false)
    rerender(true)
    layout(120)
    act(() => jest.advanceTimersByTime(300))
    rerender(false)
    act(() => jest.advanceTimersByTime(210))
    expect(result.current.mounted).toBe(false)
    expect(result.current.viewport.height).toBe(0)
    rerender(true)
    act(() => jest.advanceTimersByTime(300))
    expect(result.current.mounted).toBe(true)
    expect(result.current.viewport.height).toBe(120)
  })

  it('动画中途反向从当前进度继续，不被旧回调卸载', () => {
    const { result, rerender, layout } = setup(false)
    rerender(true)
    layout(120)
    act(() => jest.advanceTimersByTime(100))
    const mid = result.current.viewport.height
    expect(mid).toBeGreaterThan(0)
    expect(result.current.viewport.opacity).toBeGreaterThan(0)
    rerender(false)
    act(() => jest.advanceTimersByTime(64))
    expect(result.current.viewport.height).toBeLessThan(mid)
    rerender(true)
    act(() => jest.advanceTimersByTime(300))
    expect(result.current.mounted).toBe(true)
    expect(result.current.viewport.height).toBe(120)
    expect(result.current.viewport.opacity).toBe(1)
    expect(result.current.viewport.translateY).toBe(0)
  })

  it('系统关闭动画时直接切换状态', () => {
    jest.mocked(isAnimationDisabled).mockReturnValue(true)
    const { result, rerender, layout } = setup(false)
    rerender(true)
    layout(120)
    expect(result.current.mounted).toBe(true)
    expect(result.current.viewport).toEqual({ height: 120, opacity: 1, translateY: 0 })
    rerender(false)
    expect(result.current.mounted).toBe(false)
    expect(result.current.viewport).toEqual({
      height: 0,
      opacity: 0,
      translateY: -6
    })
  })

  it('展开后内容高度变化重新测量并过渡', () => {
    const { result, layout } = setup(true)
    layout(120)
    layout(180)
    act(() => jest.advanceTimersByTime(300))
    expect(result.current.viewport.height).toBe(180)
  })
})
