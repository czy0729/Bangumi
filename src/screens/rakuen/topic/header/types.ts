/*
 * @Author: czy0729
 * @Date: 2025-10-15 21:25:14
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 */
import type { SharedValue } from 'react-native-reanimated'
import type { HandleScrollToTop } from '../types'

export type Props = {
  onScrollToTop: HandleScrollToTop

  /** 头部渐显进度, 由列表滚动在 UI 线程驱动 */
  transitionProgress?: SharedValue<number>
}
