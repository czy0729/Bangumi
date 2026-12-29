/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 白天水面反光起伏
 */
import { useAnimatedStyle } from 'react-native-reanimated'

import type { Props, Reflection } from './types'

export function useReflection(clock: Props['clock'], reflection: Reflection) {
  const { depth, phase, speed } = reflection
  return useAnimatedStyle(() => {
    const t = clock.value / 1000
    const swell = t * 0.58 - depth * 5
    const ripple = t * speed + phase + 0.48 * Math.sin(swell)
    const light = 0.5 + 0.5 * Math.cos(ripple)
    return {
      opacity: (0.68 + depth * 0.32) * (0.18 + light * 0.82),
      transform: [
        { translateX: 3 * Math.sin(swell) + 1.8 * Math.sin(ripple) },
        { translateY: (0.5 + depth) * Math.cos(swell) + 0.7 * Math.cos(ripple) },
        { scaleX: 0.82 + 0.23 * light },
        { scaleY: 0.55 + depth * 0.55 }
      ] as const
    }
  })
}
