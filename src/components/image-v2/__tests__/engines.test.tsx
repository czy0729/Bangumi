/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Android 和 Web 图片引擎事件适配
 */
import { Animated } from 'react-native'
import { act, render } from '@testing-library/react-native'
import Android from '../engine/index.android'
import Web from '../engine/index.web'

jest.mock('react-native-fast-image', () => 'FastImage')
jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  Animated: { View: 'View', Value: jest.fn(), timing: jest.fn(() => ({ start: jest.fn() })) },
  Easing: { linear: value => value }
}))
jest.mock('@stores', () => ({ _: { flatten: style => style } }))
jest.mock('@utils', () => ({
  omit: (props, keys) =>
    Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key))),
  stl: (...styles) => styles
}))

const uri = 'https://example.org/image.jpg'
const shared = {
  source: { uri, headers: { Referer: 'https://example.org' } },
  style: { width: 100, height: 50 },
  containerStyle: {},
  remote: true,
  fade: true,
  onError: jest.fn(),
  onLoad: jest.fn()
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('Engine', () => {
  it('Android 保留 fallback、优先级和进度事件，同地址更新透传属性', () => {
    const onProgress = jest.fn()
    const view = render(
      <Android {...shared} props={{ fallback: true, priority: 'high' }} onProgress={onProgress} />
    )
    const node = view.UNSAFE_getByProps({ fadeDuration: 0 })
    const image = node.props
    expect(image.source).toMatchObject({ uri, priority: 'high', cache: 'immutable' })
    expect(image.fallback).toBe(true)
    image.onProgress({ nativeEvent: { loaded: 3, total: 8 } })
    expect(onProgress).toHaveBeenCalledWith({ loaded: 3, total: 8 })
    image.onProgress({ nativeEvent: {} })
    expect(onProgress).toHaveBeenLastCalledWith({ loaded: 0, total: 0 })
    const event = { nativeEvent: { width: 900, height: 600 } }
    image.onLoad(event)
    image.onLoad(event)
    expect(Animated.timing).toHaveBeenCalledTimes(1)
    expect(Animated.timing).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ duration: 180, useNativeDriver: true, isInteraction: false })
    )
    expect(shared.onLoad).toHaveBeenCalledWith(event)
    view.rerender(<Android {...shared} fade={false} props={{ resizeMode: 'contain' }} />)
    const updated = view.UNSAFE_getByProps({ fadeDuration: 0 })
    expect(updated).toBe(node)
    expect(updated.props.source).toBe(image.source)
    expect(updated.props.fallback).toBe(true)
    expect(updated.props.resizeMode).toBe('contain')
  })

  it('Web 第三方图片使用无来源懒加载，按真实图片事件结束', () => {
    const view = render(<Web {...shared} props={{ autoSize: 100 }} />)
    const img = () => view.UNSAFE_getByProps({ src: uri }).props
    expect(img().referrerPolicy).toBe('no-referrer')
    expect(img().loading).toBe('lazy')
    expect(img().style.opacity).toBe(0)
    act(() => img().onLoad({ currentTarget: { naturalWidth: 400, naturalHeight: 200 } }))
    expect(shared.onLoad).toHaveBeenCalledWith({
      nativeEvent: { source: { uri, width: 400, height: 200 } }
    })
    expect(img().style.opacity).toBe(1)
    img().onError()
    expect(shared.onError).toHaveBeenCalledTimes(1)
  })
})
