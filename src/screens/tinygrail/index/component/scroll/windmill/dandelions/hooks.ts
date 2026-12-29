/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 蒲公英摆动与绒毛离枝
 */
import { useAnimatedStyle } from 'react-native-reanimated'
import { flight, sway } from './utils'

import type { FlowerProps, SeedProps } from './types'

export function useFlower({ clock, wind, width, flower }: FlowerProps) {
  const { offset, scale, delay, lean } = flower
  const stem = useAnimatedStyle(() => {
    const { pull, release } = wind.value
    const now = clock.value
    const angle = sway(now, now - release - delay, pull, lean)
    return {
      transform: [
        { translateX: (offset < 0 ? width.value : 0) + offset - 20 },
        { rotate: `${angle}rad` },
        { scale }
      ] as const
    }
  })
  const puff = useAnimatedStyle(() => {
    const { release } = wind.value
    const age = clock.value - release - delay - 100
    const loss = release < 0 ? 0 : Math.max(0, Math.min(1, age / 400, (2600 - age) / 1400))
    return { opacity: 1 - loss * 0.68, transform: [{ scale: 1 - loss * 0.45 }] }
  })
  return {
    /** 花茎摆动 */
    stem,
    /** 绒球缩小 */
    puff
  }
}

export function useSeed({ clock, wind, width, flower, index }: SeedProps) {
  const { offset, scale, delay, lean } = flower
  return useAnimatedStyle(() => {
    const { release } = wind.value
    const now = clock.value
    const pose = flight(now, release, delay, index)
    if (!pose) return { opacity: 0 }

    const right = offset < 0
    const angle = sway(pose.start, pose.start - release - delay, 0, lean)
    const x = (right ? width.value : 0) + offset + 26 * scale * Math.sin(angle)
    const y = -26 * scale * Math.cos(angle)
    return {
      opacity: pose.opacity,
      transform: [
        { translateX: x + (right ? pose.x * 0.22 : pose.x) },
        { translateY: y + pose.y },
        { rotate: `${pose.tilt}rad` },
        { scale: 1 - index * 0.08 }
      ] as const
    }
  })
}
