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
  useSharedValue: (value: number | boolean) => jest.requireActual('react').useRef({ value }).current,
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

it('忽略零高度，首测刚好放下时直接展开且只通知一次', () => {
  const { layout, result, onExpand } = setup()
  layout(0)
  expect(result.current.phase).toBe('initial')
  layout(200)
  layout(600)
  expect(result.current.phase).toBe('expanded')
  expect(result.current.containerStyle).toMatchObject({ maxHeight: undefined, minHeight: undefined })
  expect(onExpand).toHaveBeenCalledTimes(1)
  expect(timing).not.toHaveBeenCalled()
  expect(feedback).not.toHaveBeenCalled()
})

it('点击由外部接管时不解除折叠', () => {
  const onPress = jest.fn()
  const { layout, press, result, onExpand } = setup({ onPress })
  layout(400)
  press()
  expect(onPress).toHaveBeenCalledTimes(1)
  expect(onExpand).not.toHaveBeenCalled()
  expect(result.current.phase).toBe('collapsed')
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
  expect(result.current.containerStyle).toMatchObject({ maxHeight: undefined, minHeight: undefined })
})

it('强制折叠时等高内容不依赖第二次布局', () => {
  const { layout, press, result } = setup({ checkLayout: false })
  expect(result.current.containerStyle).toMatchObject({ maxHeight: 200, minHeight: 200 })
  layout(200)
  expect(result.current.phase).toBe('collapsed')
  press()
  act(() => calls().find(([, , complete]) => complete)[2](true))
  expect(result.current.phase).toBe('expanded')
  expect(result.current.containerStyle).toMatchObject({ maxHeight: undefined, minHeight: undefined })
})

it('预览内容不足一屏时，遮罩退场不能打断全文展开', () => {
  const { layout, press, result } = setup({ checkLayout: false })
  layout(100)
  press()
  const mask = calls().find(([, , complete]) => complete)
  layout(600)
  act(() => mask[2](true))
  expect(result.current.phase).toBe('opening')
  act(() => calls().find(([value]) => value === 600)[2](true))
  expect(result.current.phase).toBe('expanded')
  expect(result.current.containerStyle).toMatchObject({ maxHeight: undefined, minHeight: undefined })
})

it('系统关闭动画时直接显示全文并通知上层', () => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(true)
  const { layout, press, result, onExpand } = setup()
  layout(500)
  press()
  expect(onExpand).toHaveBeenCalledTimes(1)
  expect(result.current.phase).toBe('expanded')
  expect(result.current.containerStyle).toMatchObject({ maxHeight: undefined, minHeight: undefined })
  expect(timing).not.toHaveBeenCalled()
})
