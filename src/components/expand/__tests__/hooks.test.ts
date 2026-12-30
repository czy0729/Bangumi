/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 首次测高、懒加载与展开动画完成时序
 */
import { act, renderHook } from '@testing-library/react-native'
import { feedback, isAnimationDisabled, timing } from '@utils'
import { useExpand } from '../hooks'

import type { LayoutChangeEvent } from 'react-native'
import type { UseExpandOptions } from '../types'

jest.mock('@utils', () => ({
  feedback: jest.fn(),
  isAnimationDisabled: jest.fn(() => false),
  timing: jest.fn((value: number) => value)
}))
jest.mock('react-native-reanimated', () => ({
  Easing: { bezier: (...args: number[]) => args, linear: 'linear' },
  useSharedValue: (value: number | boolean) =>
    jest.requireActual('react').useRef({ value }).current,
  // 复用首次 mapper，模拟 JS 状态更新未重建动画样式。
  useAnimatedStyle: (read: () => unknown) => jest.requireActual('react').useRef(read).current()
}))

const calls = () => (timing as jest.Mock).mock.calls

function setup(options: UseExpandOptions = {}) {
  const onExpand = jest.fn()
  const { result } = renderHook(() => useExpand(200, { onExpand, ...options }))
  const layout = (height: number) => {
    const event = { nativeEvent: { layout: { height } } } as LayoutChangeEvent
    act(() => result.current.handleLayout(event))
  }
  return { result, layout, onExpand, press: () => act(() => result.current.handlePress()) }
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(false)
})

it('首帧先限高测自然高度，未溢出不限高，裁切与入口同步切换', () => {
  const { layout, result, onExpand } = setup()
  expect(result.current.containerStyle).toEqual({ height: 200 })
  expect(result.current.measuring).toBe(true)
  expect(result.current.showOverlay).toBe(false)
  for (const height of [0, 100, 200, 600, 100, 300]) {
    layout(height)
    const clipped = height > 200
    expect(result.current.collapsed).toBe(clipped)
    expect(result.current.showOverlay).toBe(clipped)
    expect(result.current.measuring).toBe(clipped)
    expect(result.current.containerStyle).toEqual(clipped ? { height: 200 } : undefined)
  }
  expect(onExpand).not.toHaveBeenCalled()
  expect(timing).not.toHaveBeenCalled()
  expect(feedback).not.toHaveBeenCalled()
})

it('短预览补齐后只测全文，主动展开后不再裁切', () => {
  const { layout, result, onExpand, press } = setup({ children: () => null })
  expect(result.current.full).toBe(false)
  layout(200)
  expect(result.current.full).toBe(true)
  expect(result.current.containerStyle).toEqual({ height: 200 })
  expect(result.current.collapsed).toBe(false)
  layout(600)
  expect(result.current.full).toBe(true)
  expect(result.current.collapsed).toBe(true)
  expect(result.current.containerStyle).toEqual({ height: 200 })
  expect(onExpand).not.toHaveBeenCalled()
  press()
  act(() => calls().find(([value]) => value === 600)[2](true))
  layout(100)
  layout(800)
  expect(result.current.collapsed).toBe(false)
  expect(result.current.containerStyle.height).toBeUndefined()
  expect(onExpand).toHaveBeenCalledTimes(1)
})

it('懒加载全文与预览等高时，重新挂载测量节点后也能解除限高', () => {
  const { layout, result } = setup({ children: () => null })
  const key = result.current.measureKey
  layout(200)
  expect(result.current.full).toBe(true)
  expect(result.current.containerStyle).toEqual({ height: 200 })
  expect(result.current.measureKey).toBeGreaterThan(key)
  layout(200)
  expect(result.current.containerStyle).toBeUndefined()
  expect(result.current.measuring).toBe(false)
})

it('零高度内容测量后不占用预览高度', () => {
  const { layout, result } = setup()
  expect(result.current.containerStyle).toEqual({ height: 200 })
  layout(0)
  expect(result.current.collapsed).toBe(false)
  expect(result.current.measuring).toBe(false)
  expect(result.current.containerStyle).toBeUndefined()
})

it('阈值变化时复用已测高度', () => {
  const { result, rerender } = renderHook((limit: number) => useExpand(limit, {}), {
    initialProps: 200
  })
  act(() =>
    result.current.handleLayout({ nativeEvent: { layout: { height: 180 } } } as LayoutChangeEvent)
  )
  rerender(150)
  expect(result.current.collapsed).toBe(true)
  expect(result.current.containerStyle.height).toBe(150)
  rerender(250)
  expect(result.current.collapsed).toBe(false)
})

it('点击由外部接管时不解除折叠', () => {
  const onPress = jest.fn()
  const { layout, press, result, onExpand } = setup({ onPress })
  layout(400)
  press()
  expect(onPress).toHaveBeenCalledTimes(1)
  expect(onExpand).not.toHaveBeenCalled()
  expect(result.current.collapsed).toBe(true)
  expect(timing).not.toHaveBeenCalled()
})

it('点击后立即展开，连点只通知一次，旧目标完成不能提前解除裁切', () => {
  const { layout, press, result, onExpand } = setup()
  layout(240)
  press()
  press()
  expect(onExpand).toHaveBeenCalledTimes(1)
  expect(feedback).toHaveBeenCalledTimes(1)
  const first = calls().find(([value]) => value === 240)
  expect(first[1].duration).toBe(180)
  layout(1800)
  layout(1800)
  act(() => first[2](true))
  expect(result.current.phase).toBe('opening')
  const latest = calls().filter(([value]) => value === 1800)
  expect(latest).toHaveLength(1)
  expect(latest[0][1].duration).toBe(320)
  act(() => latest[0][2](true))
  expect(result.current.phase).toBe('expanded')
  expect(result.current.showOverlay).toBe(false)
  expect(result.current.containerStyle.height).toBeUndefined()
})

it('强制折叠时等高内容不依赖第二次布局', () => {
  const { layout, press, result } = setup({ mode: 'always', children: () => null })
  expect(result.current.containerStyle).toEqual({ height: 200 })
  expect(result.current.showOverlay).toBe(true)
  layout(200)
  expect(result.current.collapsed).toBe(true)
  expect(result.current.showOverlay).toBe(true)
  expect(result.current.measuring).toBe(true)
  expect(result.current.containerStyle).toEqual({ height: 200 })
  press()
  act(() => calls().find(([, , complete]) => complete)[2](true))
  expect(result.current.phase).toBe('expanded')
  expect(result.current.showOverlay).toBe(false)
  expect(result.current.containerStyle.height).toBeUndefined()
})

it('预览内容不足一屏时，遮罩退场不能打断全文展开', () => {
  const { layout, press, result } = setup({ mode: 'always', children: () => null })
  layout(100)
  expect(result.current.full).toBe(false)
  press()
  expect(result.current.full).toBe(true)
  const mask = calls().find(([, , complete]) => complete)
  layout(600)
  act(() => mask[2](true))
  expect(result.current.phase).toBe('opening')
  act(() => calls().find(([value]) => value === 600)[2](true))
  expect(result.current.phase).toBe('expanded')
  expect(result.current.showOverlay).toBe(false)
  expect(result.current.containerStyle.height).toBeUndefined()
})

it('系统关闭动画时直接显示全文并通知上层', () => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(true)
  const { layout, press, result, onExpand } = setup()
  layout(500)
  press()
  expect(onExpand).toHaveBeenCalledTimes(1)
  expect(result.current.phase).toBe('expanded')
  expect(result.current.showOverlay).toBe(false)
  expect(result.current.containerStyle.height).toBeUndefined()
  expect(timing).not.toHaveBeenCalled()
})
