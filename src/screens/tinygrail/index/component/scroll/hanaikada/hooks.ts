/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 */
import { useAnimatedProps, useAnimatedStyle, useDerivedValue } from 'react-native-reanimated'
import { useFrame } from '../hooks'
import { fallingAt } from './utils'

import type { Clock } from '../types'

export function useHanaikada(clock: Clock) {
  const frame = useFrame(clock, 40)
  const petals = useDerivedValue(() => fallingAt(frame.value))
  const faces = useAnimatedProps(() => ({ d: petals.value.faces }))
  const folds = useAnimatedProps(() => ({ d: petals.value.folds }))
  const ripples = useAnimatedProps(() => ({ d: petals.value.ripples }))
  return { frame, faces, folds, ripples }
}

export function useRaft(frame: ReturnType<typeof useFrame>, layer: number) {
  return useAnimatedStyle(() => {
    const t = frame.value / (1720 - layer * 215) + layer * 2.1
    return {
      transform: [
        { translateX: (3 + layer * 1.6) * Math.sin(t) + 1.8 * Math.sin(t * 0.48) },
        { translateY: (1 + layer * 0.55) * Math.cos(t * 1.7) },
        { rotate: `${0.45 * Math.sin(t * 1.4)}deg` }
      ] as const
    }
  })
}
