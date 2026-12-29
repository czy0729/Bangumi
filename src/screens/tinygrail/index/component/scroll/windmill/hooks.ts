/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 下拉增速，松手后随风减速
 */
import { useAnimatedReaction, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useFrame } from '../hooks'

import type { Props } from './types'

export function useWindmill({ clock, wind }: Props) {
  const angle = useSharedValue(0)
  const frame = useFrame(clock, 50)
  useAnimatedReaction(
    () => clock.value,
    (now, previous) => {
      if (!now || previous === null || now < previous) {
        angle.value = 0
        return
      }
      const { pull, release } = wind.value
      const gust = Math.max(0, 1 - (now - release) / 2400)
      const speed = 0.018 + 0.004 * Math.sin(now / 3200) + 0.072 * Math.max(pull, gust ** 2)
      angle.value += (now - previous) * speed
    }
  )
  const near = useAnimatedStyle(() => ({
    transform: [{ rotate: `${32 + angle.value}deg` }]
  }))
  const far = useAnimatedStyle(() => ({
    transform: [{ rotate: `${58 + angle.value * 1.25}deg` }]
  }))
  const clouds = useAnimatedStyle(() => ({
    transform: [{ translateX: 22 * Math.sin(frame.value / 12600) }]
  }))
  return {
    /** 近景风车旋转 */
    near,
    /** 远景风车旋转 */
    far,
    /** 云层漂移 */
    clouds
  }
}
