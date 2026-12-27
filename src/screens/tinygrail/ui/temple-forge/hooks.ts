/*
 * @Author: czy0729
 * @Date: 2026-12-27 14:31:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 精炼聚光、闪耀与星尘衰减
 */
import { useEffect } from 'react'
import {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { scheduleOnRN } from '@utils/worklets'

import type { ForgeOptions, Props } from './types'

const DIM = 300
const HOLD = 950
const REVEAL = 1100
const FADE = 2150
const END = 2500

function tween(value: number, times: number[], values: number[]) {
  'worklet'
  return interpolate(value, times, values, Extrapolation.CLAMP)
}

export function useForge({ phase, animated, onReveal }: ForgeOptions) {
  const elapsed = useSharedValue(0)
  const lit = phase === 'lit'
  const clock = useDerivedValue(() =>
    tween(elapsed.value, [DIM, HOLD, REVEAL, FADE], [0, 500, 600, lit ? 1800 : 850])
  )
  const sky = useAnimatedStyle(() => ({
    opacity: tween(elapsed.value, [0, DIM, FADE, END], [0, 1, 1, 0])
  }))
  useAnimatedReaction(
    () => clock.value >= 600,
    (reached, previous) => {
      if (reached && !previous) scheduleOnRN(onReveal)
    },
    [clock, onReveal]
  )

  useEffect(() => {
    const target = phase === 'charging' ? HOLD : END
    const remaining = target - elapsed.value
    elapsed.value =
      animated && remaining > 0
        ? withTiming(target, { duration: remaining, easing: Easing.linear })
        : target
    return () => cancelAnimation(elapsed)
  }, [animated, elapsed, phase])

  return { clock, sky }
}

export function useRadiance({ phase, clock }: Pick<Props, 'phase' | 'clock'>) {
  const lit = phase === 'lit'
  const gather = useAnimatedStyle(() => ({
    opacity: tween(clock.value, [0, 110, 390, 510, 600], [0, 0.85, 1, 0.55, 0]),
    transform: [
      { translateY: tween(clock.value, [0, 240, 520], [23, 15, 0]) },
      { scale: tween(clock.value, [0, 240, 520], [1.05, 0.84, 0.14]) },
      { rotate: `${tween(clock.value, [0, 520], [-26, 18])}deg` }
    ] as const
  }))
  const glow = useAnimatedStyle(() => ({
    opacity: tween(
      clock.value,
      [0, 280, 500, 600, 850, 1460],
      [0, 0.18, 0.7, lit ? 1 : 0.82, lit ? 0.54 : 0, 0]
    ),
    transform: [
      {
        scale: lit
          ? tween(clock.value, [0, 500, 635, 1040, 1460], [0.18, 0.46, 1.12, 0.94, 0.72])
          : tween(clock.value, [0, 500, 600, 850], [0.18, 0.46, 0.54, 0.06])
      }
    ]
  }))
  const bloom = useAnimatedStyle(() => ({
    opacity: tween(clock.value, [500, 600, 820, 1260, 1620], [0, 1, 0.94, 0.55, 0]),
    transform: [
      { translateY: tween(clock.value, [500, 880, 1620], [0, 1, 14]) },
      { scale: tween(clock.value, [500, 630, 850, 1150, 1620], [0.04, 0.52, 0.86, 1, 1.08]) }
    ] as const
  }))
  const embers = useAnimatedStyle(() => ({
    opacity: tween(clock.value, [580, 740, 1040, 1800], [0, 0.95, 0.68, 0]),
    transform: [
      { translateY: tween(clock.value, [580, 980, 1800], [0, 4, 25]) },
      { scale: tween(clock.value, [580, 750, 1050, 1800], [0.03, 0.38, 0.66, 0.82]) }
    ] as const
  }))
  return { gather, glow, bloom, embers }
}
