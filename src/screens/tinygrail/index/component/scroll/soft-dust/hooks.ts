/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 晨光与雪面闪光
 */
import { useAnimatedStyle } from 'react-native-reanimated'
import { useFrame } from '../hooks'

import type { Crystal, Props } from './types'

export const SUN_PHASE = 0.7
export const SUN_SPEED = 0.54

function sunlight(t: number, phase: number, speed: number) {
  'worklet'
  return 0.5 + 0.5 * Math.sin(t * speed * 1.4 + phase)
}

export function beam(time: number, phase: number, speed: number) {
  'worklet'
  const t = time / 1000
  const drift = 12 * Math.sin(t * 0.35) + 7 * Math.sin(t * speed + phase)
  const light = sunlight(t, phase, speed)
  return {
    opacity: 0.38 + 0.6 * light,
    transform: [{ translateX: drift }, { scaleX: 0.96 + 0.08 * light }] as const
  }
}

export function useDaySky(clock: Props['clock']) {
  const frame = useFrame(clock, 50)
  const clouds = useAnimatedStyle(() => ({
    transform: [{ translateX: 24 * Math.sin((frame.value / 1000) * 0.16) } as const]
  }))
  const wide = useAnimatedStyle(() => beam(frame.value, SUN_PHASE, SUN_SPEED))
  const narrow = useAnimatedStyle(() => beam(frame.value, 2.8, 0.81))
  const edge = useAnimatedStyle(() => beam(frame.value, 4.9, 0.66))
  return {
    /** 云层漂移 */
    clouds,
    /** 宽光束 */
    wide,
    /** 窄光束 */
    narrow,
    /** 卡边光束 */
    edge
  }
}

export function useCrystal(clock: Props['clock'], crystal: Crystal) {
  const { phase, speed } = crystal
  return useAnimatedStyle(() => {
    const t = clock.value / 1000
    const glint = (0.5 + 0.5 * Math.cos(t * speed + phase)) ** 5
    const light = sunlight(t, SUN_PHASE, SUN_SPEED)
    return { opacity: 0.26 + (0.38 + 0.36 * light) * glint }
  })
}
