/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 花浪与空中花瓣的风速差
 */
import { useAnimatedStyle } from 'react-native-reanimated'
import { useFrame, useScenePull } from '../hooks'

import type { Props } from '../wheat/types'

export function useMeadow({ clock, wind }: Props) {
  // 花浪与花瓣变化缓慢，按 50ms 步进减少 SVG 图层属性更新。
  const frame = useFrame(clock, 50)
  // 光照变化更慢，80ms 步进即可。
  const lightFrame = useFrame(clock, 80)
  const pull = useScenePull(wind)
  const far = useAnimatedStyle(() => {
    const t = frame.value / 2300
    return {
      transform: [
        { translateX: 2 * Math.sin(t) + 4 * pull.value },
        { translateY: Math.sin(t * 1.6) - 1.5 * pull.value }
      ] as const
    }
  })
  const near = useAnimatedStyle(() => {
    const t = frame.value / 1460
    return {
      transform: [
        { translateX: 3 * Math.sin(t) + 9 * pull.value },
        { translateY: 1.6 * Math.sin(t * 1.3) - 3 * pull.value },
        { rotate: `${0.55 * Math.sin(t) + pull.value}deg` }
      ] as const
    }
  })
  const light = useAnimatedStyle(() => ({
    opacity: 0.85 + 0.14 * Math.sin(lightFrame.value / 3800),
    transform: [{ translateX: 12 * Math.sin(lightFrame.value / 6200) }]
  }))
  return { far, near, light, frame, pull }
}

export function usePetals(
  { frame, pull }: ReturnType<typeof useMeadow>,
  phase: number,
  duration: number
) {
  return useAnimatedStyle(() => {
    const t = (frame.value / duration + phase) % 1
    const arc = Math.sin(t * Math.PI * 2)
    return {
      opacity: Math.min(0.84, t * 6, (1 - t) * 6),
      transform: [
        { translateX: 92 * (t - 0.5) + 13 * arc + 32 * pull.value },
        { translateY: 90 * (t - 0.5) + 8 * Math.sin(t * 13) - 21 * pull.value },
        { rotate: `${5 * arc - 5 * pull.value}deg` }
      ] as const
    }
  })
}
