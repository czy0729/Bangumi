/*
 * @Author: czy0729
 * @Date: 2026-12-28 11:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 11:00:00
 *
 * 收藏状态初始定位与手动切换
 */
import React from 'react'
import { withSpring, withTiming } from 'react-native-reanimated'
import { useStatusBtnGroup } from '../hooks'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from '../types'

jest.mock('@constants', () => ({
  COLLECTION_STATUS: ['wish', 'collect', 'do', 'on_hold', 'dropped'].map(value => ({ value }))
}))
jest.mock('@stores', () => ({
  _: {
    hairlineWidth: 0,
    colorMain: 'main',
    colorPrimary: 'primary',
    colorWarning: 'warning',
    select: (light: string) => light
  }
}))
jest.mock('@utils', () => ({ isAnimationDisabled: jest.fn(() => false) }))
jest.mock('react-native-reanimated', () => ({
  withSequence: (...steps: number[]) => steps[steps.length - 1],
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read(),
  interpolateColor: (value: number) => value,
  withSpring: jest.fn((value: number) => value),
  withTiming: jest.fn((value: number) => value)
}))

const { act, create } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let renderer: any
let group: ReturnType<typeof useStatusBtnGroup>

function Probe({ value }: Pick<Props, 'value'>) {
  group = useStatusBtnGroup(value)
  return null
}

function render(value: Props['value']) {
  act(() => {
    const element = React.createElement(Probe, { value })
    if (renderer) renderer.update(element)
    else renderer = create(element)
  })
}

beforeEach(() => {
  jest.useFakeTimers()
})
afterEach(() => {
  act(() => renderer.unmount())
  renderer = undefined
  jest.useRealTimers()
  jest.clearAllMocks()
})

it('首项索引 0 正常选中', () => {
  render('wish')
  expect(group.blockStyle).toMatchObject({ backgroundColor: 'main' })
  expect(group.buttonStyles[0]).toMatchObject({ color: 1 })
})

it.each(['do', ''] as const)('延迟布局和状态回填直接定位，只有手动切换播放滑动：%s', value => {
  render(value)
  act(() => {
    jest.advanceTimersByTime(100)
    group.handleContainerLayout({ nativeEvent: { layout: { width: 300 } } } as LayoutChangeEvent)
  })
  render('do')
  render('do')
  expect(group.blockStyle).toMatchObject({
    width: 60,
    transform: [{ translateX: 120 }, { scaleX: 1 }]
  })
  expect(withSpring).not.toHaveBeenCalled()
  expect(withTiming).not.toHaveBeenCalled()
  group.handleButtonPress(1)
  render('collect')
  expect(withSpring).toHaveBeenCalledTimes(1)
  expect(group.blockStyle).toMatchObject({
    backgroundColor: 'warning',
    transform: [{ translateX: 60 }, { scaleX: 1 }]
  })
})

it('跨格只向终点色过渡，快速反向以最后一次选择为准', () => {
  render('wish')
  group.handleButtonPress(2)
  render('do')
  group.handleButtonPress(0)
  render('wish')
  expect(
    (withTiming as jest.Mock).mock.calls
      .map(([value]) => value)
      .filter(value => typeof value === 'string')
  ).toEqual(['primary', 'main'])
  expect(group.blockStyle).toMatchObject({ backgroundColor: 'main' })
  expect(group.buttonStyles[2]).toMatchObject({ color: 0 })
})

it('系统禁用动效时手动选择也直接定位', () => {
  jest.requireMock('@utils').isAnimationDisabled.mockReturnValueOnce(true)
  render('wish')
  group.handleButtonPress(2)
  render('do')
  expect(withTiming).not.toHaveBeenCalled()
  expect(withSpring).not.toHaveBeenCalled()
  expect(group.blockStyle).toMatchObject({ backgroundColor: 'primary' })
})
