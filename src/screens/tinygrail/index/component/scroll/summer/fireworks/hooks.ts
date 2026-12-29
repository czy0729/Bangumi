/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 串天猴光点、尾迹与倒影
 */
import { useAnimatedProps, useDerivedValue } from 'react-native-reanimated'
import { flightAt } from './utils'

import type { RocketHookProps } from './types'

export function useRocket({ time, still, flight, slot }: RocketHookProps) {
  const frame = useDerivedValue(() => flightAt(time.value, still, flight, slot))
  const head = useAnimatedProps(() => {
    const f = frame.value
    return { cx: f?.cx ?? 0, cy: f?.cy ?? 0, opacity: f?.opacity ?? 0 }
  })
  const glow = useAnimatedProps(() => {
    const f = frame.value
    return {
      cx: f?.cx ?? 0,
      cy: f?.cy ?? 0,
      r: 5 + 7 * (f?.flash ?? 0),
      opacity: (f?.opacity ?? 0) * 0.78
    }
  })
  const trail = useAnimatedProps(() => ({
    d: frame.value?.trail ?? 'M0 0',
    opacity: (frame.value?.opacity ?? 0) * 0.78
  }))
  const sparks = useAnimatedProps(() => ({
    d: frame.value?.sparks ?? 'M0 0',
    opacity: (frame.value?.embers ?? 0) * 0.76
  }))
  const reflection = useAnimatedProps(() => ({
    d: frame.value?.reflection ?? 'M0 0',
    opacity: (frame.value?.embers ?? 0) * 0.34 + (frame.value?.flash ?? 0) * 0.35
  }))
  return { head, glow, trail, sparks, reflection }
}
