/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { render } from '@testing-library/react-native'
import Switch, { Switch as NamedSwitch } from '../index'
import { Switch as LazySwitch } from '../index.lazy'

import type { ComponentProps } from 'react'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  I18nManager: { isRTL: false },
  PanResponder: { create: panHandlers => ({ panHandlers }) }
}))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View' },
  useSharedValue: value => require('react').useState(() => ({ value }))[0],
  interpolateColor: (progress, _, colors) => colors[Number(progress > 0.5)],
  useAnimatedStyle: getter => getter,
  Easing: { out: fn => fn, quad: value => value * value }
}))
jest.mock('@utils/hooks/useActive', () => () => true)
jest.mock('@stores', () => ({ _: { create: Object, select: light => light } }))
jest.mock('@utils', () => ({ stl: (...styles) => styles, timing: target => target }))

const common = { testID: 'switch', accessibilityLabel: '开关测试' }

it('自绘轻点、拖动、取消及读屏激活按受控值提交，按压宽度始终在轨道内', () => {
  const onChange = jest.fn()
  const props = { ...common, checked: true, onChange }
  const screen = render(<Switch {...props} />)
  const view = screen.getByTestId('switch')
  const handlers = view.props
  const thumb = () => view.props.children.props.style[1]()
  const start = () => handlers.onPanResponderGrant()
  const move = (dx: number, dy = 0, numberActiveTouches = 1) =>
    handlers.onPanResponderMove(null, { dx, dy, numberActiveTouches })
  const end = (dx = 0) =>
    handlers.onPanResponderRelease(null, { dx, dy: 0, numberActiveTouches: 0 })
  const resting = thumb()
  const travel = resting.transform[0].translateX
  expect(handlers.hitSlop.top + 25 + handlers.hitSlop.bottom).toBe(44)
  expect(resting.width + travel).toBeCloseTo(52)
  start()
  expect(thumb().width).toBeGreaterThan(resting.width)
  expect(thumb().width + thumb().transform[0].translateX).toBeCloseTo(52)
  end()
  end()
  expect(thumb()).toEqual(resting)
  start()
  expect(handlers.onShouldBlockNativeResponder()).toBe(false)
  move(-19)
  expect(handlers.onPanResponderTerminationRequest()).toBe(false)
  end(0)
  start()
  move(2, 6)
  expect(handlers.onPanResponderTerminationRequest()).toBe(true)
  end()
  start()
  move(-19, 0, 2)
  end(-19)
  start()
  handlers.onPanResponderTerminate()
  end()
  start()
  end(-travel / 2)
  expect(onChange.mock.calls).toEqual([[false]])
  start()
  end(-travel / 2 - 1)
  handlers.onAccessibilityAction()
  expect(onChange.mock.calls).toEqual([[false], [false], [false]])
  start()
  screen.rerender(<Switch {...props} disabled />)
  end()
  handlers.onAccessibilityAction()
  expect(handlers.onStartShouldSetPanResponder({ nativeEvent: { touches: [{}] } })).toBe(false)
  expect(onChange).toHaveBeenCalledTimes(3)
})

it('父级回写后切换目标反转，校验或缺少回调时不激活', () => {
  const onChange = jest.fn()
  const props = { ...common, onChange }
  const screen = render(<Switch {...props} />)
  const view = () => screen.getByTestId('switch').props
  const activate = view().onAccessibilityAction
  activate()
  expect(view().accessibilityState.checked).toBe(false)
  screen.rerender(<Switch {...props} checked busy />)
  expect(view().accessibilityState).toEqual({ checked: true, disabled: true, busy: true })
  activate()
  screen.rerender(<Switch {...props} checked />)
  activate()
  screen.rerender(<Switch {...common} />)
  expect(view().accessibilityState.disabled).toBe(true)
  activate()
  expect(onChange.mock.calls).toEqual([[true], [false]])
})

it('testID 变化不打断进行中的拖动', () => {
  const onChange = jest.fn()
  const props = { ...common, checked: true, onChange }
  const screen = render(<Switch {...props} />)
  const handlers = screen.getByTestId('switch').props
  handlers.onPanResponderGrant()
  screen.rerender(<Switch {...props} testID='renamed' />)
  handlers.onPanResponderRelease(null, { dx: -100, dy: 0 })
  expect(onChange.mock.calls).toEqual([[false]])
})

it('普通和默认入口一致，懒加载入口接受相同的受控参数', () => {
  expect(NamedSwitch).toBe(Switch)
  const current: ComponentProps<typeof Switch> = { ...common, checked: true, onChange: jest.fn() }
  expect(<LazySwitch {...current} />).toHaveProperty('props.checked', true)
})
