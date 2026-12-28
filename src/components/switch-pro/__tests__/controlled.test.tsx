/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { render } from '@testing-library/react-native'
import Switch, { Switch as NamedSwitch } from '../../switch'
import { Switch as LazySwitch } from '../../switch/index.lazy'
import Android from '../index.android'
import SwitchPro, { SwitchPro as NamedPro } from '../index'
import { SwitchPro as LazyPro } from '../index.lazy'

import type { ComponentProps } from 'react'
import type { ToggleSwitchFn } from '../types'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  Switch: 'Switch',
  I18nManager: { isRTL: false },
  PanResponder: { create: panHandlers => ({ panHandlers }) }
}))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View' },
  useSharedValue: value => require('react').useState(() => ({ value }))[0],
  useAnimatedStyle: getter => getter,
  Easing: { out: fn => fn, quad: value => value * value }
}))
jest.mock('@utils/hooks/useActive', () => () => true)
jest.mock('@stores', () => ({ _: { create: Object, select: light => light } }))
jest.mock('@utils', () => ({ stl: (...styles) => styles, timing: target => target }))

const common = { testID: 'switch', accessibilityLabel: '开关测试' }

it('原生父级拒绝后仍按当前值发出请求，外部更新和同值事件不回调', () => {
  const onChange = jest.fn()
  const screen = render(<Switch {...common} color='red' onChange={onChange} />)
  const view = () => screen.getByTestId('switch').props
  const request = view().onValueChange
  expect(view().ios_backgroundColor).toBe('red')
  expect(view().value).toBe(false)
  request(false)
  request(true)
  expect(view().value).toBe(false)
  request(true)
  screen.rerender(<Switch {...common} checked onChange={onChange} />)
  expect(view().value).toBe(true)
  expect(view().ios_backgroundColor).toBeUndefined()
  request(true)
  request(false)
  expect(onChange.mock.calls).toEqual([[true], [true], [false]])
  screen.rerender(<Switch {...common} />)
  expect(view().disabled).toBe(true)
  request(true)
  expect(onChange).toHaveBeenCalledTimes(3)
})

it('Android 禁用和校验中不响应；同时传两种回调只调用同步入口', () => {
  const onSyncPress = jest.fn()
  const onAsyncPress = jest.fn()
  const props = { ...common, value: true, onSyncPress, onAsyncPress }
  const screen = render(<Android {...props} busy disabled />)
  const view = () => screen.getByTestId('switch').props
  const request = view().onValueChange
  expect(view().accessibilityState).toEqual({ checked: true, disabled: true, busy: true })
  request(false)
  screen.rerender(<Android {...props} disabled />)
  expect(view().disabled).toBe(true)
  request(false)
  screen.rerender(<Android {...props} busy />)
  request(false)
  screen.rerender(<Android {...props} />)
  request(false)
  expect(onSyncPress.mock.calls).toEqual([[false]])
  expect(onAsyncPress).not.toHaveBeenCalled()
})

it('旧完成函数绑定目标，取消、重复、过期、禁用和卸载后不提交', () => {
  const pending: ToggleSwitchFn[] = []
  const accept = jest.fn()
  const props = {
    ...common,
    value: true,
    onAsyncPress: (done: ToggleSwitchFn) => pending.push(done)
  }
  const screen = render(<Android {...props} />)
  const request = screen.getByTestId('switch').props.onValueChange
  request(false)
  request(false)
  pending[0](true, accept)
  pending[1](false, accept)
  pending[1](true, accept)
  request(false)
  pending[2](true, accept)
  pending[2](true, accept)
  request(false)
  screen.rerender(<Android {...props} value={false} />)
  pending[3](true, accept)
  request(true)
  screen.rerender(<Android {...props} value={false} disabled />)
  pending[4](true, accept)
  screen.rerender(<Android {...props} value={false} />)
  request(true)
  screen.unmount()
  pending[5](true, accept)
  expect(accept.mock.calls).toEqual([[false]])
})

it('自绘轻点、拖动、取消及读屏激活按受控值提交，按压宽度始终在轨道内', () => {
  const onSyncPress = jest.fn()
  const props = { ...common, value: true, onSyncPress }
  const screen = render(<SwitchPro {...props} />)
  const view = screen.getByTestId('switch')
  const handlers = view.props
  const thumb = () => view.props.children.props.style[0]()
  const start = () => handlers.onPanResponderGrant()
  const move = (dx: number, dy = 0, numberActiveTouches = 1) =>
    handlers.onPanResponderMove(null, { dx, dy, numberActiveTouches })
  const end = (dx = 0) =>
    handlers.onPanResponderRelease(null, { dx, dy: 0, numberActiveTouches: 0 })
  start()
  expect(thumb().width + thumb().transform[0].translateX).toBeCloseTo(48)
  end()
  end()
  expect(thumb().width).toBe(28)
  expect(thumb().transform[0].translateX).toBe(20)
  start()
  move(-19)
  end(0)
  start()
  move(2, 6)
  end()
  start()
  move(-19, 0, 2)
  end(-19)
  start()
  handlers.onPanResponderTerminate()
  end()
  start()
  end(-10)
  expect(onSyncPress.mock.calls).toEqual([[false]])
  start()
  end(-11)
  handlers.onAccessibilityTap()
  expect(onSyncPress.mock.calls).toEqual([[false], [false], [false]])
  start()
  screen.rerender(<SwitchPro {...props} disabled />)
  end()
  handlers.onAccessibilityTap()
  expect(handlers.onStartShouldSetPanResponder({ nativeEvent: { touches: [{}] } })).toBe(false)
  expect(onSyncPress).toHaveBeenCalledTimes(3)
})

it('普通和默认入口一致，懒加载入口接受相同的受控参数', () => {
  expect(NamedSwitch).toBe(Switch)
  expect(NamedPro).toBe(SwitchPro)
  const current: ComponentProps<typeof Switch> = { ...common, checked: true, onChange: jest.fn() }
  const legacy: ComponentProps<typeof SwitchPro> = { ...common, value: false, onSyncPress: jest.fn() }
  expect(<LazySwitch {...current} />).toHaveProperty('props.checked', true)
  expect(<LazyPro {...legacy} />).toHaveProperty('props.value', false)
})
