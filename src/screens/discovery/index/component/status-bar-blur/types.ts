/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

export type ScrollHandler = (event: NativeSyntheticEvent<NativeScrollEvent>) => void

export type StatusBarBlurScroll = {
  /** 列表滚动位置, 非 iOS 端不提供 */
  scrollY?: SharedValue<number>

  /** 包装后的滚动回调 */
  handleScroll: ScrollHandler
}

export type Props = {
  /** 列表滚动位置, 非 iOS 端不提供 */
  scrollY?: SharedValue<number>

  /** 状态栏高度 */
  statusBarHeight: number
}
