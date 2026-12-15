/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useAnimatedStyle, withTiming } from 'react-native-reanimated'
import { CONFIG, PERSPECTIVE } from '@components/flip/ds'
import { IOS } from '@constants'

import type { UseFlipStyleOptions } from './types'

export function useFlipStyle({ activeRef, isBefore, height }: UseFlipStyleOptions) {
  return useAnimatedStyle(() => {
    const flipped = isBefore ? activeRef.value === 1 : activeRef.value === 0

    return {
      opacity: withTiming(isBefore ? 1 - activeRef.value : activeRef.value, CONFIG),
      transform: [
        { perspective: PERSPECTIVE },
        { rotateX: withTiming(IOS || !flipped ? '0deg' : '90deg', CONFIG) },
        { translateY: withTiming(-activeRef.value * height, CONFIG) }
      ]
    } as const
  })
}
