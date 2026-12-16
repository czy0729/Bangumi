/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 记录列表滚动位置供状态栏毛玻璃渐显使用
 */
import { useSharedValue } from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'

import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import type { ScrollHandler, StatusBarBlurScroll } from './types'

export function useStatusBarBlurScroll(onScroll: ScrollHandler): StatusBarBlurScroll {
  const scrollY = useSharedValue(0)
  const handleScroll = useStableFn((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    onScroll(event)
    scrollY.value = event.nativeEvent.contentOffset.y
  })

  return { scrollY, handleScroll }
}
