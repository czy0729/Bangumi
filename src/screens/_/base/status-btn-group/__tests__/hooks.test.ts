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
  _: { colorMain: 'main', colorPrimary: 'primary', select: (light: string) => light }
}))
jest.mock('react-native-reanimated', () => ({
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
  expect(group.blockStyle).toMatchObject({ width: 60, transform: [{ translateX: 120 }] })
  expect(withSpring).not.toHaveBeenCalled()
  expect(withTiming).not.toHaveBeenCalled()
  group.handleButtonPress(1)
  render('collect')
  expect(withSpring).toHaveBeenCalledTimes(1)
  expect(group.blockStyle).toMatchObject({ transform: [{ translateX: 60 }] })
})
