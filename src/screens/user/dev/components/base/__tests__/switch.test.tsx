/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { render } from '@testing-library/react-native'
import { systemStore, userStore } from '@stores'
import Base from '../index'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), NativeModules: {} }))
jest.mock('@stores', () => ({
  _: { mt: {} },
  userStore: { isDeveloper: false },
  systemStore: {
    state: { dev: false, devEvent: { enabled: true } },
    toggleDev: jest.fn(),
    toggleDevEvent: jest.fn()
  }
}))
jest.mock('@utils/hooks', () => ({
  useNavigation: () => ({}),
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default
}))
jest.mock('@utils/hooks/app-startup/useErrorHandlerAndroid.android', () => ({}))
jest.mock('@components', () => ({ Switch: 'Switch', Text: 'Text', Touchable: 'View' }))
jest.mock('@_', () => ({
  IconTouchable: 'View',
  SettingText: 'Text',
  ItemSetting: ({ ft, withoutFeedback }) =>
    require('react').createElement('View', { withoutFeedback }, ft)
}))

beforeEach(() => {
  jest.clearAllMocks()
  Object.assign(userStore, { isDeveloper: false })
  systemStore.state.dev = false
  systemStore.state.devEvent.enabled = true
})

it('非开发者仅可操作开发模式，外部已达到目标时不再取反', () => {
  const screen = render(<Base />)
  expect(screen.queryByLabelText('Track Points')).toBeNull()
  const control = screen.getByLabelText('Dev Mode')
  expect(control.props.checked).toBe(false)
  expect(control.parent.props.withoutFeedback).toBe(true)
  control.props.onChange(true)
  systemStore.state.dev = true
  control.props.onChange(true)
  expect(systemStore.toggleDev).toHaveBeenCalledTimes(1)
})

it('开发者关闭埋点时只切换 enabled 一次', () => {
  Object.assign(userStore, { isDeveloper: true })
  const screen = render(<Base />)
  const control = screen.getByLabelText('Track Points')
  expect(control.props.checked).toBe(true)
  expect(control.parent.props.withoutFeedback).toBe(true)
  control.props.onChange(false)
  systemStore.state.devEvent.enabled = false
  control.props.onChange(false)
  expect(systemStore.toggleDevEvent).toHaveBeenCalledTimes(1)
  expect(systemStore.toggleDevEvent).toHaveBeenCalledWith('enabled')
  expect(systemStore.toggleDev).not.toHaveBeenCalled()
})
