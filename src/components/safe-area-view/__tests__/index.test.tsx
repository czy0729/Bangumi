/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { StyleSheet } from 'react-native'
import { SafeAreaView as Screen } from '@_/base/safe-area-view'
import { SafeAreaProvider } from '@utils/thirdParty/safe-area'
import { SafeAreaView } from '../index'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('@utils', () => ({ stl: (...styles: unknown[]) => styles }))
jest.mock('@stores', () => ({ _: { container: { screen: { flex: 1 } } } }))
// iOS 依赖槽的包入口会拉入未编译的 ESM codegen 文件, 统一从 lib/commonjs 取纯 JS 实现
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/lib/commonjs/SafeAreaContext')
)
jest.mock('react-native-safe-area-context/lib/commonjs/NativeSafeAreaProvider', () => ({
  NativeSafeAreaProvider: 'RNCSafeAreaProvider'
}))

const { render, fireEvent } = jest.requireActual('@testing-library/react-native')
const portrait = {
  frame: { x: 0, y: 0, width: 390, height: 800 },
  insets: { top: 44, bottom: 34, left: 0, right: 0 }
}
const landscape = {
  frame: { x: 0, y: 0, width: 800, height: 390 },
  insets: { top: 0, bottom: 12, left: 40, right: 40 }
}

describe('双端安全区容器', () => {
  it('页面默认不留顶部，窗口旋转后按新方向更新', () => {
    const view = render(
      <SafeAreaProvider initialMetrics={portrait}>
        <Screen />
      </SafeAreaProvider>
    )
    const style = () => StyleSheet.flatten(view.UNSAFE_getByType('View').props.style)
    expect(style()).toEqual({ flex: 1, paddingBottom: 34 })
    fireEvent(view.root, 'insetsChange', { nativeEvent: landscape })
    expect(style()).toEqual({ flex: 1, paddingLeft: 40, paddingRight: 40, paddingBottom: 12 })
  })

  it.each([
    {
      name: '竖屏三键导航',
      host: { ...portrait, insets: { top: 24, bottom: 48, left: 0, right: 0 } },
      modalInsets: { top: 24, bottom: 0, left: 0, right: 0 },
      before: { paddingTop: 24, paddingBottom: 48 },
      after: { paddingTop: 24 }
    },
    {
      name: '横屏侧边导航',
      host: { ...landscape, insets: { top: 0, bottom: 0, left: 32, right: 48 } },
      modalInsets: { top: 0, bottom: 0, left: 32, right: 0 },
      before: { paddingLeft: 32, paddingRight: 48 },
      after: { paddingLeft: 32 }
    }
  ])('$name：弹窗首帧继承宿主，原生测量后仅更新弹窗', ({ host, modalInsets, before, after }) => {
    const view = render(
      <SafeAreaProvider initialMetrics={host}>
        <SafeAreaView testID='host' />
        <SafeAreaView testID='panel' modal />
      </SafeAreaProvider>
    )
    const style = (id: string) => StyleSheet.flatten(view.getByTestId(id).props.style)
    const panel = view.getByTestId('panel')
    expect(panel.type).toBe('View')
    expect(style('host')).toEqual(before)
    expect(style('panel')).toEqual(before)

    fireEvent(panel, 'insetsChange', { nativeEvent: { frame: host.frame, insets: modalInsets } })
    expect(style('panel')).toEqual(after)
    expect(style('host')).toEqual(before)
  })
})
