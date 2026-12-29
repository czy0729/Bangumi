/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景帧节流与极简缎带起伏
 */
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'

import type { Clock } from './types'
import type { Props } from './wheat/types'

export function useScenePull(wind: Props['wind']) {
  const strength = useSharedValue(0)
  useAnimatedReaction(
    () => wind.value.pull,
    (pull, previous) => {
      strength.value = !pull && previous ? withTiming(0, { duration: 1050 }) : pull
    }
  )
  return strength
}

export function useFrame(clock: Clock, interval: number) {
  return useDerivedValue(() => Math.floor(clock.value / interval) * interval)
}

export function useRibbon(clock: Clock, period: number) {
  return useAnimatedStyle(() => {
    const phase = ((clock.value % period) / period) * Math.PI * 2
    return {
      transform: [
        { translateY: 2 * Math.sin(phase) },
        { scaleY: 1 + 0.012 * Math.sin(phase * 2) }
      ] as const
    }
  })
}
