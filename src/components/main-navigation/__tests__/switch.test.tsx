/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useContext, useEffect } from 'react'
import { AccessibilityInfo, View } from 'react-native'
import { systemStore } from '@stores'
import { act, render } from '@testing-library/react-native'
import BlurViewRoot from '@_/base/blur-view-layout/root/index.android'
import BlurViewBottomTab from '@_/base/blur-view-layout/bottom-tab/index.android'
import BlurViewTab from '@_/base/blur-view-layout/tab/index.android'
import { MotionContext } from '../context'
import { MainNavigation } from '../index'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View',
  AccessibilityInfo: { isReduceMotionEnabled: jest.fn(), addEventListener: jest.fn() }
}))
jest.mock('@react-navigation/native', () => ({ useRoute: () => ({ name: 'Home' }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 24 }) }))
jest.mock('@utils/hooks', () => ({ useInsets: () => ({ headerHeight: 80 }) }))
jest.mock('@utils', () => ({ stl: (...args: unknown[]) => args }))
jest.mock('@stores', () => ({
  systemStore: {},
  _: {
    container: {},
    memoStyles: () => () => ({}),
    select: (light: unknown) => light,
    deep: jest.fn(),
    r: (n: number) => n
  }
}))
jest.mock('@components', () => ({
  HardwareTextureRootBlurView: 'BlurRoot',
  HardwareTextureBlurView: 'BlurLayer',
  SafeAreaBottom: 'Fill'
}))

const mounted = jest.fn()
const removed = jest.fn()
let change: (reduced: boolean) => void

function Page() {
  useEffect(() => {
    mounted()
  }, [])
  return <View testID={useContext(MotionContext) ? 'motion' : 'still'} />
}

function tree(enabled: boolean) {
  return (
    <MainNavigation enabled={enabled}>
      <BlurViewRoot>
        <Page />
        <BlurViewTab length={3} />
        <BlurViewBottomTab />
      </BlurViewRoot>
    </MainNavigation>
  )
}

describe('MainNavigation', () => {
  beforeEach(() => {
    mounted.mockClear()
    removed.mockClear()
    ;(AccessibilityInfo.addEventListener as jest.Mock).mockImplementation((_, listener) => {
      change = listener
      return { remove: removed }
    })
    ;(AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mockReturnValue(new Promise(() => {}))
  })

  it.each([
    [false, false],
    [true, false],
    [false, true],
    [true, true]
  ])('顶部模糊 %s、底部模糊 %s 切换时保留页面实例和原偏好', (top, bottom) => {
    Object.assign(systemStore, { blurTopTabs: top, blurBottomTabs: bottom })
    const { rerender, toJSON } = render(tree(false))
    const original = toJSON()
    rerender(tree(true))
    expect(JSON.stringify(toJSON())).not.toMatch(/BlurLayer|Fill/)
    rerender(tree(false))
    expect(toJSON()).toEqual(original)
    expect(mounted).toHaveBeenCalledTimes(1)
    expect(removed).toHaveBeenCalledTimes(1)
  })

  it('初值未返回时静止，迟到的初值不覆盖系统变更', async () => {
    let resolve: (value: boolean) => void
    ;(AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mockReturnValue(
      new Promise(done => {
        resolve = done
      })
    )
    const { getByTestId, unmount } = render(tree(true))
    expect(getByTestId('still')).toBeTruthy()
    act(() => change(false))
    expect(getByTestId('motion')).toBeTruthy()
    act(() => change(true))
    await act(async () => resolve(false))
    expect(getByTestId('still')).toBeTruthy()
    unmount()
    expect(removed).toHaveBeenCalledTimes(1)
  })
})
