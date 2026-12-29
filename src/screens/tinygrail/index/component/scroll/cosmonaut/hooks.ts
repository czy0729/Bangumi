/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 02:00:00
 *
 * 暮海升空、烟柱遮光与水面反光
 */
import {
  useAnimatedProps,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useFrame } from '../hooks'
import { trail } from './utils'

import type { Props } from '../backdrop/types'
import type { Clock } from '../types'

const DURATION = 36000
const STILL_T = 0.76

function useGlints(frame: Pick<Clock, 'value'>, phase: number) {
  return useAnimatedProps(() => {
    const t = frame.value / 1000
    const wave = Math.sin(t * (3.2 + phase * 0.4) + phase) + 0.5 * Math.sin(t * 7.3 - phase)
    const shine = (wave + 1.5) / 3
    return { opacity: 0.13 + 0.87 * shine ** 2, strokeWidth: 0.55 + 1.35 * shine }
  })
}

export function useFlight(clock: Clock, release: Props['release'], still: boolean, ratio: number) {
  const frame = useFrame(clock, 50)
  const elapsed = useSharedValue(0)
  useAnimatedReaction(
    () => (still ? -1 : frame.value),
    (now, previous) => {
      if (previous === null || previous < 0 || now <= previous || elapsed.value >= DURATION) return
      elapsed.value = Math.min(DURATION, elapsed.value + now - previous)
    }
  )
  useAnimatedReaction(
    () => release.value,
    (now, previous) => {
      if (!still && previous !== null && now !== previous && elapsed.value >= DURATION) {
        elapsed.value = 0
      }
    }
  )
  const flight = useDerivedValue(() => {
    const t = still ? STILL_T : elapsed.value / DURATION
    const s = (t * DURATION) / 1000
    const power =
      0.5 + 0.26 * Math.sin(s * 2.4) + 0.16 * Math.sin(s * 5.7 + 1) + 0.08 * Math.sin(s * 13.1)
    return {
      ...trail(354 * t, t * 13),
      power,
      opacity: Math.min(1, t * 45, (1 - t) * 10)
    }
  })
  const plume = useAnimatedProps(() => ({ d: flight.value.smoke, opacity: flight.value.opacity }))
  const rim = useAnimatedProps(() => ({ d: flight.value.light, opacity: flight.value.opacity }))
  const flare = useAnimatedProps(() => {
    const { x, y, opacity, power } = flight.value
    const r = 20 + power * 21
    return { cx: x, cy: y, rx: r, ry: r * ratio, opacity: opacity * (0.64 + power * 0.36) }
  })
  const spark = useAnimatedProps(() => {
    const { x, y, opacity, power } = flight.value
    const w = 5 + 7 * power
    const h = w * ratio * 1.18
    return {
      d: `M${x} ${y - h - 0.8}l.85 ${h} ${w} .8 ${-w} .8 -.85 ${h} -.85 ${-h} ${-w} -.8 ${w} -.8Z`,
      opacity: opacity * (0.5 + 0.5 * power)
    }
  })
  const cast = useAnimatedProps(() => ({ d: flight.value.cast, opacity: flight.value.opacity }))
  const shade = useAnimatedProps(() => flight.value.shade)
  const vapor = useAnimatedProps(() => ({ opacity: flight.value.opacity }))
  const glints = useGlints(frame, 0)
  const ripples = useGlints(frame, 2.1)
  const glitter = useGlints(frame, 4.2)
  const reflection = useAnimatedProps(() => {
    const { x, y, opacity, power } = flight.value
    const strength = Math.max(0, 1 - Math.abs(130 - y) / 88)
    return {
      cx: x - 14,
      cy: 168 + Math.abs(130 - y) * 0.48,
      opacity: opacity * strength * (0.2 + power * 0.32)
    }
  })

  return { plume, rim, flare, spark, cast, shade, vapor, glints, ripples, glitter, reflection }
}
