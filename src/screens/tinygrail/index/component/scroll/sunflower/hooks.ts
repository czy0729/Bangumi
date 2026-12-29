/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 海边云层与向日葵阵风
 */
import { useAnimatedStyle } from 'react-native-reanimated'
import { useFrame, useScenePull } from '../hooks'

import type { SeededSceneProps } from '../backdrop/types'

export function useSunflower({ clock, wind }: SeededSceneProps) {
  const frame = useFrame(clock, 50)
  const sky = useFrame(clock, 100)
  const pull = useScenePull(wind)
  const clouds = useAnimatedStyle(() => ({
    transform: [{ translateX: 15 * Math.sin(sky.value / 17000) }]
  }))
  return { frame, pull, clouds }
}

export function useSway({ frame, pull }: ReturnType<typeof useSunflower>, x: number) {
  return useAnimatedStyle(() => {
    const t = frame.value / 1000 - x / 175
    const gust = Math.pow(0.5 + 0.5 * Math.cos(t * 0.82 - 2), 6)
    const angle = 0.8 * Math.sin(t * 2.6) + gust * (3.8 + Math.sin(t * 4)) + pull.value * 5
    return {
      transform: [
        { translateX: angle * 1.45 },
        { translateY: angle * 0.28 },
        { rotate: `${angle}deg` }
      ] as const
    }
  })
}
