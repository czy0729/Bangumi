/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 单日横滑的列表保活范围
 */
import { fireEvent, render } from '@testing-library/react-native'
import Tabs from '../component/list/tabs'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@constants', () => ({ IMG_HEIGHT: 100, IMG_WIDTH: 70, LIST_EMPTY: {} }))
jest.mock('@constants/env', () => ({ IOS: true }))
jest.mock('@stores/calendar/onair', () => ({ ON_AIR: {} }))
jest.mock('@utils/context', () => ({ SceneActiveContext: require('react').createContext(true) }))
jest.mock('@utils/utils', () => ({ stl: () => ({}) }))
jest.mock('@stores', () => ({
  _: { create: Object, orientation: 'portrait', window: { width: 390 } },
  useStore() {
    const [page, onTabChange] = require('react').useState(10)
    return { $: { state: { lateNight: false }, page, onTabChange } }
  }
}))
jest.mock('../component/list/styles', () => ({ memoStyles: () => ({}) }))
jest.mock('../component/tool-bar', () => () => null)
jest.mock('../component/list/index', () => ({ page }: { page: number }) => {
  return require('react').createElement('View', { testID: `day-${page}` })
})

jest.mock('@components/tab-view/tab-view/utils', () => ({
  defaultRenderLazyPlaceholder: () => null,
  MemoPager: ({ children, onIndexChange }) => {
    const React = require('react')
    return children({
      render: pages => React.createElement('View', { testID: 'pager', onIndexChange }, pages),
      addEnterListener: () => undefined,
      jumpTo: jest.fn()
    })
  }
}))
jest.mock('@components', () => ({
  TabView: require('@components/tab-view/tab-view').default,
  TabBar: ({ onTabPress, navigationState, jumpTo }) =>
    require('react').createElement('View', {
      testID: 'dates',
      onPress(page: number) {
        const route = navigationState.routes[page]
        const preventDefault = jest.fn()
        onTabPress({ route, preventDefault })
        if (!preventDefault.mock.calls.length) jumpTo(route.key)
      }
    })
}))

it('连续翻页只保留相邻列表，远跳不挂载中间页，两端不越界', () => {
  const screen = render(<Tabs forwardRef={jest.fn()} />)
  const pager = screen.getByTestId('pager')
  fireEvent(pager.parent, 'layout', { nativeEvent: { layout: { width: 390, height: 700 } } })
  const mounted = () =>
    screen.getAllByTestId(/^day-/, { includeHiddenElements: true }).map(node => node.props.testID)
  expect(mounted()).toEqual(['day-9', 'day-10', 'day-11'])
  for (let page = 11; page <= 20; page += 1) {
    fireEvent(pager, 'indexChange', page)
    expect(mounted().length).toBeLessThanOrEqual(3)
  }
  expect(mounted()).toEqual(['day-19', 'day-20'])
  fireEvent.press(screen.getByTestId('dates'), 0)
  expect(mounted()).toEqual(['day-0', 'day-1'])
  fireEvent.press(screen.getByTestId('dates'), 12)
  expect(mounted()).toEqual(['day-11', 'day-12', 'day-13'])
})
