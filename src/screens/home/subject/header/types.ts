/*
 * @Author: czy0729
 * @Date: 2025-09-28 19:32:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-09-28 19:40:28
 */
import type { SharedValue } from 'react-native-reanimated'
import type { HandleScrollTo, HandleScrollToTop } from '../types'

export type Props = {
  /** 滚动到指定区块 */
  onScrollTo: HandleScrollTo

  /** 滚动到顶 */
  onScrollToTop: HandleScrollToTop

  /** 头部渐显进度, 由列表滚动在 UI 线程驱动 */
  transitionProgress?: SharedValue<number>
}
