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
    linear: 'linear',
    cubic: 'cubic',
    quad: 'quad',
    out: (curve: string) => `out-${curve}`,
    in: (curve: string) => `in-${curve}`,
    bezier: (...args: number[]) => args
  },
  withDelay: jest.fn((_: number, animation: number) => animation),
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

const env = jest.requireMock<{ IOS: boolean; ANDROID: boolean }>('@constants/env')

afterEach(() => {
  env.IOS = true
  env.ANDROID = false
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

it('Android 原版分层弹窗前景晚进早退各 60ms，退场中重开不延迟', () => {
  const { withDelay } = jest.requireMock('react-native-reanimated')
  env.IOS = false
  env.ANDROID = true
  config.MODAL_FADE_PRESET = 'classic'
  const { result, update } = renderHook({ renderSurface: children => children })
  result.current.handleLayout(layout())
  expect(withDelay).toHaveBeenCalledWith(60, 1)
  expect(calls.map(([, options]) => options)).toEqual([
    { duration: 440, easing: 'out-quad' },
    { duration: 500, easing: 'out-cubic' },
    { duration: 500, easing: 'out-cubic' }
  ])
  update({ visible: false })
  expect(calls.slice(3).map(([, options]) => options)).toEqual([
    { duration: 190, easing: 'linear' },
    { duration: 250, easing: 'in-quad' },
    { duration: 250, easing: 'in-quad' }
  ])
  update({ visible: true })
  expect(withDelay).toHaveBeenCalledTimes(1)
  expect(calls[6][1]).toEqual({ duration: 500, easing: 'out-quad' })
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

it.each(['slide-up', 'slide-down'] as const)('%s 首次有效布局后共用一个入场进度', animationType => {
  const { result, end, update } = renderHook({ animationType })
  result.current.handleLayout(layout(0))
  expect(calls).toHaveLength(0)
  expect(result.current.contentAnimatedStyle).not.toHaveProperty('marginTop')
  result.current.handleLayout(layout())
  result.current.handleLayout(layout())
  expect(calls).toHaveLength(1)
  expect(calls[0][0]).toBe(1)
  expect(calls[0][1]).toMatchObject({ duration: 250, easing: 'out-cubic' })
  act(() => calls[0][2](true))
  update({ visible: true })
  expect(result.current.contentAnimatedStyle).toHaveProperty('transform.0.translateY', 0)
  expect(end.mock.calls).toEqual([[true]])
})

it('上滑布局前关闭不等动画，重开和反向中断忽略旧批次', () => {
  const { result, end, update } = renderHook({ animationType: 'slide-up', visible: false })
  update({ visible: true })
  const stale = result.current.handleLayout
  update({ visible: false })
  expect(result.current.rendered).toBe(false)
  update({ visible: true })
  stale(layout())
  expect(calls).toHaveLength(0)
  result.current.handleLayout(layout())
  const key = result.current.cardKey
  update({ visible: false })
  update({ visible: true })
  expect(result.current.cardKey).toBe(key)
  act(() => {
    calls[0][2](true)
    calls[1][2](true)
    calls[2][2](true)
  })
  expect(end.mock.calls).toEqual([[false], [true]])
  expect(result.current.rendered).toBe(true)
})

it('上滑进度停在半途时恢复终态，迟到的回调不重复通知', () => {
  jest.useFakeTimers()
  try {
    const { result, end, update } = renderHook({ animationType: 'slide-up', visible: false })
    update({ visible: true })
    result.current.handleLayout(layout())
    result.current.motion.mask.value = 0.5
    act(() => jest.runOnlyPendingTimers())
    act(() => calls[0][2](true))
    expect(result.current.motion.mask.value).toBe(1)
    expect(end.mock.calls).toEqual([[true]])
  } finally {
    jest.useRealTimers()
  }
})

it('上滑缺失布局或完成回调时仍能展示和关闭', () => {
  jest.useFakeTimers()
  try {
    const { result, end, update } = renderHook({ animationType: 'slide-up' })
    act(() => jest.runOnlyPendingTimers())
    expect(result.current.motion.mask.value).toBe(1)
    result.current.handleLayout(layout())
    expect(calls).toHaveLength(0)
    update({ visible: false })
    act(() => jest.runOnlyPendingTimers())
    expect(result.current.rendered).toBe(false)
    act(() => calls[0][2](true))
    expect(end.mock.calls).toEqual([[true], [false]])
  } finally {
    jest.useRealTimers()
  }
})

it.each(['none', 'fade', 'slide-up'] as const)('%s 静态路径直接开关', animationType => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(animationType !== 'none')
  const { result, update, end } = renderHook({ animationType, visible: false })
  update({ visible: true })
  expect(result.current.rendered).toBe(true)
  update({ visible: false })
  expect(result.current.rendered).toBe(false)
  expect(calls).toHaveLength(0)
  expect(end.mock.calls).toEqual([[true], [false]])
})
