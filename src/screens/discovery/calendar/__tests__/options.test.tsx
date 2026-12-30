/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 20:00:00
 *
 * 放送设置布局与连续操作
 */
import { act, fireEvent, render } from '@testing-library/react-native'
import { styles as headerStyles } from '@components/header-v2/header/styles'
import { styles as popoverStyles } from '@components/header-v2/popover/styles'
import { confirm, feedback, info } from '@utils'
import { t } from '@utils/fetch'
import Calendar from '../index'
import Action from '../store/action'

import type { NavigationProps } from '@types'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View',
  Pressable: 'View'
}))
jest.mock('react-native-svg', () => ({
  __esModule: true,
  default: 'Svg',
  Circle: 'Circle',
  Path: 'Path'
}))
jest.mock('@constants', () => ({ IMG_HEIGHT: 100, IMG_WIDTH: 70, D1: 86400 }))
jest.mock('@utils', () => ({
  confirm: jest.fn(),
  getTimestamp: () => 100000,
  feedback: jest.fn(),
  info: jest.fn(),
  updateVisibleBottom: jest.fn(),
  stl: () => ({})
}))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@utils/thirdParty/open-cc', () => ({}))
jest.mock('@utils/thirdParty/pangu-lite', () => ({}))
jest.mock('../utils', () => ({}))
jest.mock(
  '../store/fetch',
  () =>
    class {
      state = require('mobx').observable({ ...require('../store/ds').STATE, _loaded: true })
      calendar = { _loaded: true }
      isAirTimeMissing = true
      save = jest.fn()
      setState = require('mobx').action(patch => Object.assign(this.state, patch))
    }
)
jest.mock('@stores', () => ({
  _: {
    create: Object,
    memoStyles: fn => fn,
    r: value => value,
    select: light => light,
    window: {},
    mt: {},
    mb: {},
    mr: {},
    xs: 4,
    sm: 8,
    md: 16,
    device: phone => phone,
    padIncrease: 2,
    fontSizeAdjust: 0,
    lineHeightRatio: 1.32,
    bottom: 102,
    web: (_web, native) => native,
    container: { bottom: { paddingBottom: 102 } }
  },
  calendarStore: { fetchOnAir: jest.fn() },
  StoreContext: require('react').createContext(null),
  useStore: () => ({ $: mockStore })
}))
jest.mock('../hooks', () => ({ useCalendarPage: () => ({ $: mockStore }) }))
jest.mock('../header', () => () => null)
jest.mock('../component/list', () => () => null)
jest.mock(
  '../component/list/tabs',
  () => () => require('react').createElement(require('../component/tool-bar').default)
)
jest.mock('../component/tool-bar/onair', () => () => null)
jest.mock('@components', () => {
  const { createElement } = require('react')
  return {
    ToolBar: 'View',
    ActionSheet: ({ show, children, onClose, contentContainerStyle }) =>
      show
        ? createElement('View', { testID: 'sheet', onClose, contentContainerStyle }, children)
        : null,
    Component: 'View',
    Page: 'View',
    Flex: Object.assign(({ children }) => children, { Item: 'View' }),
    Highlight: 'Text',
    Text: 'Text',
    Touchable: 'View',
    Switch: ({ checked, onChange, accessibilityLabel }) =>
      createElement('View', {
        accessibilityLabel,
        accessibilityState: { checked },
        onPress: (target = !checked) => onChange(target)
      }),
    HeaderPlaceholder: () => null,
    Iconfont: () => null,
    Divider: () => null
  }
})
jest.mock('@_', () => ({
  ItemSettingBlock: jest.requireActual('@_/item/setting-block').ItemSettingBlock,
  ItemSetting: ({ ft }) => ft
}))

let mockStore: Action

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})

afterEach(() => {
  jest.useRealTimers()
})

function advance(ms: number = 40) {
  act(() => {
    jest.advanceTimersByTime(ms)
  })
}

function setup() {
  mockStore = new Action()
  const screen = render(<Calendar {...({} as NavigationProps)} />)
  const press = (label: string) => fireEvent.press(screen.getByLabelText(label))
  const checked = (label: string) => screen.getByLabelText(label).props.accessibilityState.checked
  press('放送设置')
  return { screen, press, checked }
}

it('设置入口与头部三点中心对齐', () => {
  const { screen } = setup()
  const trigger = screen.getByLabelText('放送设置')
  const center = headerStyles.header.paddingHorizontal + popoverStyles.icon.width / 2
  expect(trigger.props.style.width / 2).toBe(center)
})

it('浏览方式和条目布局使用相同字号，各有一个默认选中的单选项', () => {
  const { screen, checked } = setup()
  const { size } = screen.getByText('整周平铺').props
  expect(size).toBeGreaterThan(0)
  for (const title of ['整周平铺', '单日横滑', '列表', '网格']) {
    expect(screen.getByText(title).props.size).toBe(size)
    expect(screen.getByLabelText(title).props.accessibilityRole).toBe('radio')
    expect(checked(title)).toBe(title === '整周平铺' || title === '列表')
  }
})

it('清除筛选后仍可打开设置，滚动内容保留底部间距', () => {
  const { screen, press } = setup()
  const sheet = screen.getByTestId('sheet')
  expect(sheet.props.contentContainerStyle.paddingBottom).toBe(102)
  fireEvent(sheet, 'close')
  act(() => mockStore.onTag('日常 (2)'))
  press('清除筛选')
  expect(mockStore.state.tag).toBe('')
  expect(screen.queryByLabelText('清除筛选')).toBeNull()
  press('放送设置')
  expect(screen.getByTestId('sheet')).toBeTruthy()
})

it('面板先响应五项选择，列表随后一次更新并保存', () => {
  const { screen, press, checked } = setup()
  const sheet = screen.getByTestId('sheet')
  act(() => mockStore.onTabChange(10))
  press('整周平铺')
  press('列表')
  expect(feedback).not.toHaveBeenCalled()
  for (const label of ['单日横滑', '网格', '仅显示收藏', '显示未知时间番剧', '深夜时段']) {
    press(label)
    expect(checked(label)).toBe(true)
  }
  expect(checked('列表')).toBe(false)
  expect(feedback).toHaveBeenCalledTimes(5)
  expect(mockStore.state).toMatchObject({
    singleDay: false,
    page: 10,
    layout: 'list',
    type: 'all',
    expand: false,
    lateNight: false
  })
  expect(mockStore.save).not.toHaveBeenCalled()
  advance()
  expect(mockStore.state).toMatchObject({
    singleDay: true,
    page: -1,
    layout: 'grid',
    type: 'collect',
    expand: true,
    lateNight: true
  })
  expect(screen.getByTestId('sheet')).toBe(sheet)
  expect(mockStore.save).toHaveBeenCalledTimes(1)
  expect(t).toHaveBeenCalledTimes(2)
  expect(info).not.toHaveBeenCalled()
})

it('同一目标不重复取反，改回原值撤销提交且保留页码', () => {
  const { screen, press, checked } = setup()
  act(() => mockStore.onTabChange(9))
  press('单日横滑')
  press('整周平铺')
  press('仅显示收藏')
  fireEvent.press(screen.getByLabelText('仅显示收藏'), true)
  expect(checked('仅显示收藏')).toBe(true)
  press('仅显示收藏')
  advance()
  expect(checked('仅显示收藏')).toBe(false)
  expect(mockStore.state.page).toBe(9)
  expect(mockStore.save).not.toHaveBeenCalled()
  expect(t).not.toHaveBeenCalled()
})

it('旧批次不抢先提交，未编辑字段跟随外部变更', () => {
  const { press, checked } = setup()
  press('网格')
  press('列表')
  press('网格')
  expect(checked('网格')).toBe(true)
  advance(30)
  press('深夜时段')
  act(() => {
    mockStore.setState({ expand: true })
  })
  expect(checked('显示未知时间番剧')).toBe(true)
  advance(10)
  expect(mockStore.save).not.toHaveBeenCalled()
  advance(30)
  expect(mockStore.state).toMatchObject({ layout: 'grid', lateNight: true, expand: true })
  expect(mockStore.save).toHaveBeenCalledTimes(1)
})

it('立即关闭和卸载都提交最后选择，重开不受旧定时器影响', () => {
  const { screen, press, checked } = setup()
  press('网格')
  fireEvent(screen.getByTestId('sheet'), 'close')
  expect(mockStore.state.layout).toBe('grid')
  expect(screen.queryByTestId('sheet')).toBeNull()
  press('放送设置')
  expect(checked('网格')).toBe(true)
  press('列表')
  screen.unmount()
  expect(mockStore.state.layout).toBe('list')
  advance()
  expect(mockStore.save).toHaveBeenCalledTimes(2)
})

it('换季提示的旧确认不能覆盖之后明确关闭的选择', async () => {
  const { press, checked } = setup()
  await mockStore.checkAirTimeMissing()
  const accept = jest.mocked(confirm).mock.calls[0][1]
  press('显示未知时间番剧')
  press('显示未知时间番剧')
  act(() => {
    accept()
  })
  advance()
  expect(checked('显示未知时间番剧')).toBe(false)
  expect(mockStore.state.expand).toBe(false)
})
