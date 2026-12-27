/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 弹窗布局、反向中断与完成通知
 */
import React from 'react'
import { isAnimationDisabled, timing } from '@utils'
import { useModalAnimation } from '../hooks'

import type { LayoutChangeEvent } from 'react-native'
import type { ModalAnimationOptions } from '../hooks'

jest.mock('@src/config/app', () => ({ MODAL_FADE_PRESET: 'quick' }))
jest.mock('@constants/device', () => ({ PAD: false }))
jest.mock('@constants/env', () => ({ IOS: true }))
jest.mock('@utils', () => ({
  isAnimationDisabled: jest.fn(() => false),
  timing: jest.fn((value: number) => value)
}))
jest.mock('react-native-reanimated', () => ({
  Easing: {
    cubic: 'cubic',
    quad: 'quad',
    out: (curve: string) => `out-${curve}`,
    in: (curve: string) => `in-${curve}`,
    bezier: (...args: number[]) => args
  },
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read()
}))

const { act, create } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const calls = (timing as jest.Mock).mock.calls
const layout = (width = 300) =>
  ({ nativeEvent: { layout: { width, height: 400 } } } as LayoutChangeEvent)
let renderer: any

function renderHook(options: ModalAnimationOptions = {}) {
  const end = jest.fn()
  const result = { current: undefined as ReturnType<typeof useModalAnimation> }
  let props: ModalAnimationOptions = {
    visible: true,
    animationType: 'fade',
    animateAppear: true,
    onAnimationEnd: end,
    ...options
  }
  function Probe() {
    result.current = useModalAnimation(props)
    return null
  }
  act(() => {
    renderer = create(React.createElement(Probe))
  })
  return {
    result,
    end,
    update(next: ModalAnimationOptions) {
      props = { ...props, ...next }
      act(() => renderer.update(React.createElement(Probe)))
    }
  }
}

const config = jest.requireMock<{ MODAL_FADE_PRESET: 'classic' | 'quick' }>('@src/config/app')

afterEach(() => {
  config.MODAL_FADE_PRESET = 'quick'
  act(() => renderer.unmount())
  calls.length = 0
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(false)
})

it('原版按相同曲线同步缩放和渐变，退场放大至 1.05', () => {
  config.MODAL_FADE_PRESET = 'classic'
  const { result, update, end } = renderHook()
  expect(result.current.contentAnimatedStyle).toHaveProperty('transform.1.scale', 1.05)
  result.current.handleLayout(layout())
  expect(calls.map(([target]) => target)).toEqual([1, 1, 1])
  expect(calls.map(([, options]) => options)).toEqual(
    Array(3).fill({ duration: 500, easing: 'out-cubic' })
  )
  update({ visible: false })
  expect(calls.slice(3).map(([target]) => target)).toEqual([0, 0, 1.05])
  expect(calls.slice(3).map(([, options]) => options)).toEqual(
    Array(3).fill({ duration: 250, easing: 'in-quad' })
  )
  act(() => calls[4][2](true))
  expect(end.mock.calls).toEqual([[false]])
  expect(result.current.rendered).toBe(false)
})

it('首次可见保持透明，只有首次有效布局启动入场，聚焦不重播', () => {
  const { result, end, update } = renderHook()
  expect(result.current.contentAnimatedStyle).toHaveProperty('transform.1.scale', 1.035)
  expect(result.current.maskAnimatedStyle).toMatchObject({ opacity: 0 })
  expect(result.current.motion.foreground.value).toBe(0)
  result.current.handleLayout(layout(0))
  expect(calls).toHaveLength(0)
  result.current.handleLayout(layout())
  result.current.handleLayout(layout())
  expect(calls.map(([, config]) => config.duration)).toEqual([200, 200, 280])
  update({ focus: true })
  expect(calls).toHaveLength(4)
  update({ focus: true })
  expect(result.current.contentAnimatedStyle).toHaveProperty('transform.0.translateY', -178.5)
  act(() => calls[2][2](true))
  expect(end.mock.calls).toEqual([[true]])
})

it('布局前关闭立即释放，旧布局事件不能启动重开后的动画', () => {
  const { result, end, update } = renderHook({ visible: false })
  update({ visible: true })
  const stale = result.current.handleLayout
  update({ visible: false })
  expect(result.current.rendered).toBe(false)
  expect(end.mock.calls).toEqual([[false]])
  update({ visible: true })
  stale(layout())
  expect(calls).toHaveLength(0)
  result.current.handleLayout(layout())
  expect(calls).toHaveLength(3)
})

it('退场中重开复用卡片，过期、取消和重复回调均不生效', () => {
  const { result, end, update } = renderHook()
  result.current.handleLayout(layout())
  const key = result.current.cardKey
  update({ visible: false })
  expect(calls.slice(3).map(([v, config]) => [v, config.duration])).toEqual([
    [0, 150],
    [0, 180],
    [0.975, 180]
  ])
  expect(calls[3][2]).toBeUndefined()
  update({ visible: true })
  expect(result.current.cardKey).toBe(key)
  expect(calls).toHaveLength(9)
  act(() => {
    calls[2][2](true)
    calls[4][2](true)
    calls[8][2](false)
  })
  expect(end).not.toHaveBeenCalled()
  expect(result.current.rendered).toBe(true)
  update({ visible: false })
  act(() => {
    calls[4][2](true)
    calls[10][2](true)
    calls[10][2](true)
  })
  expect(end.mock.calls).toEqual([[false]])
  expect(result.current.rendered).toBe(false)
})

it('未开启首次入场时直接显示', () => {
  const { result } = renderHook({ animateAppear: false })
  result.current.handleLayout(layout())
  expect(result.current.motion.foreground.value).toBe(1)
  expect(calls).toHaveLength(0)
})

it.each(['slide-up', 'slide-down'] as const)('%s 不等布局，沿用 250ms', animationType => {
  const { result, end } = renderHook({ animationType })
  expect(result.current.handleLayout).toBeUndefined()
  expect(calls.map(([, config]) => config.duration)).toEqual([250, 250])
  act(() => calls[1][2](true))
  expect(end.mock.calls).toEqual([[true]])
})

it.each(['none', 'fade'] as const)('%s 静态路径直接开关', animationType => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(animationType === 'fade')
  const { result, update, end } = renderHook({ animationType, visible: false })
  update({ visible: true })
  expect(result.current.rendered).toBe(true)
  update({ visible: false })
  expect(result.current.rendered).toBe(false)
  expect(calls).toHaveLength(0)
  expect(end.mock.calls).toEqual([[true], [false]])
})
