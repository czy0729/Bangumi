/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置行、帮助与文字缩放链路
 */
import { AccessibilityInfo, View } from 'react-native'
import { showImageViewer } from '@utils'
import { ItemSetting } from '../..'

import type { ItemSettingProps } from '../..'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  Text: 'Text',
  View: 'View',
  AccessibilityInfo: { announceForAccessibility: jest.fn() },
  useWindowDimensions: () => ({ fontScale: 1 })
}))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@constants', () => ({ IOS: true, WEB: false }))
jest.mock('@utils/thirdParty/open-cc', () => ({ s2t: (text: string) => text }))
jest.mock('@utils', () => ({
  stl: jest.requireActual('@utils/utils/stl').stl,
  showImageViewer: jest.fn(),
  t2s: (text: string) => text
}))
jest.mock('@stores', () => ({
  _: {
    _wind: 16,
    fontSizeAdjust: 0,
    letterSpacing: 0,
    lineHeightRatio: 1.2,
    r: (size: number) => size,
    fontSize14: { fontSize: 14 },
    fontSize13: { fontSize: 13 },
    fontSize12: { fontSize: 12 },
    colorDanger: 'danger',
    colorMain: 'main',
    create: (styles: unknown) => styles,
    memoStyles: (factory: () => unknown) => factory,
    web: (_web: unknown, native: unknown) => native,
    device: (mobile: number) => mobile,
    select: (light: unknown) => light
  },
  systemStore: { setting: {} }
}))
jest.mock('@components', () => ({
  Component: 'Component',
  Hairline: 'Hairline',
  HairlineContext: jest.requireActual('react').createContext(true),
  Iconfont: 'Iconfont',
  Touchable: 'Touchable',
  Flex: jest.requireActual('@components/flex').Flex,
  Text: jest.requireActual('@components/text').Text,
  Highlight: jest.requireActual('@components/highlight').Highlight
}))

const { create, act } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let renderer: any
function render(props: ItemSettingProps) {
  act(() => {
    const row = <ItemSetting switchRow hd='头像加速' ft={<View testID='switch' />} {...props} />
    if (renderer) renderer.update(row)
    else renderer = create(row)
  })
  return renderer.root
}

afterEach(() => {
  if (renderer) act(() => renderer.unmount())
  renderer = undefined
  jest.clearAllMocks()
})

describe('ItemSetting', () => {
  it('开关行不接管整行点击，窄屏帮助保留预览且不重挂开关', () => {
    const onPress = jest.fn()
    const thumb = [{ url: 'preview' }]
    const root = render({ thumb, onPress })
    expect(root.findAllByType('Hairline')).toHaveLength(1)
    expect(root.findAllByType('Touchable')).toHaveLength(1)
    expect(root.findByType('Iconfont').props.name).toBe('md-info-outline')
    const control = root.findByProps({ testID: 'switch' })
    const [container, tail] = root.findAllByType('View').filter(view => view.props.onLayout)
    act(() => {
      container.props.onLayout({ nativeEvent: { layout: { width: 212 } } })
      tail.props.onLayout({ nativeEvent: { layout: { width: 64 } } })
    })
    const help = root.findByType('Touchable')
    expect(help.props.accessibilityLabel).toBe('查看头像加速说明')
    expect(help.findByType('Text').props.children).toBe('查看说明')
    expect(root.findByProps({ testID: 'switch' })).toBe(control)
    act(() => help.props.onPress())
    expect(showImageViewer).toHaveBeenCalledWith(thumb, 0, true)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('无帮助入口时不增加按钮，独立帮助点击仅触发其自身回调', () => {
    const root = render({})
    expect(root.findAllByType('Touchable')).toHaveLength(0)
    const onInfoPress = jest.fn()
    const onPress = jest.fn()
    render({ onInfoPress, onPress })
    act(() => root.findByType('Touchable').props.onPress())
    expect(onInfoPress).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
    expect(showImageViewer).not.toHaveBeenCalled()
  })

  it('标题、高亮片段和常驻说明均启用系统缩放，普通设置行默认关闭', () => {
    const root = render({ filter: '加速', information: '说明' })
    const texts = root.findAllByType('Text')
    expect(texts.length).toBeGreaterThan(2)
    expect(texts.every(node => node.props.allowFontScaling)).toBe(true)
    const hit = texts.find(node => node.props.children === '加速')
    expect(hit.props.style).toContainEqual({ fontSize: 14 })
    expect(texts.find(node => node.props.children === '说明').props.style).toContainEqual({
      fontSize: 12
    })
    expect(hit.props.style).toContainEqual({ color: 'main' })
    const normal = render({ switchRow: false, filter: '加速' })
    expect(normal.findAllByType('Text').every(node => node.props.allowFontScaling === false)).toBe(
      true
    )
  })

  it('状态与错误不覆盖说明，iOS 同一错误仅播报一次', () => {
    const props = { information: '说明', switchStatus: '检查中', switchError: '失败' }
    const root = render(props)
    const texts = root.findAllByType('Text').map(node => node.props.children)
    expect(texts).toEqual(['头像加速', '说明', '检查中', '失败'])
    render({ ...props, switchStatus: '' })
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1)
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('失败')
  })
})
