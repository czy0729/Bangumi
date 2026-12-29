/*
 * @Author: czy0729
 * @Date: 2026-12-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 金沙起伏与局部位移
 */
import { useAnimatedStyle, useDerivedValue, useSharedValue } from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { useFrame } from '../hooks'
import { MAX_DEPTH } from '../snowfall/utils'
import { BLEED, motion, waveAt } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Props as EdgeProps } from '../snowfall/types'
import type { GrainProps, Props, WaveProps } from './types'

export function useWind(clock: Props['clock']) {
  const frame = useFrame(clock, 33)
  return useDerivedValue(() => waveAt(frame.value / 1000))
}

export function useWave({ state, dune }: WaveProps) {
  const { phase, far } = dune
  const wave = useAnimatedStyle(() => {
    const offset = motion(state.value, phase, far)
    return {
      opacity: offset.opacity,
      transform: [{ translateX: offset.x }, { translateY: offset.y }] as const
    }
  })
  return {
    /** 波带动画 */
    wave
  }
}

export function useEdge({ clock, target }: EdgeProps) {
  const width = useSharedValue(0)
  const frame = useFrame(clock, 33)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  const edge = useAnimatedStyle(() => {
    const { visible, edge } = target.value
    return {
      opacity: edge > 0 ? visible : 0,
      transform: [{ translateY: edge - (1 - visible) * MAX_DEPTH }]
    }
  })
  const contact = useDerivedValue(() => {
    const { delta, wind } = waveAt(frame.value / 1000)
    if (delta < -0.14 || delta > 0.94 || !width.value) return null
    const x = (wind.x * (target.value.trackWidth + 2 * BLEED)) / 432
    const room = width.value / 2 - Math.abs(x)
    if (room < 4) return null
    return { x, delta, reach: Math.min(room, 32 * wind.strength), strength: wind.strength }
  })
  return {
    /** 卡边容器动画 */
    edge,
    /** 波峰卡边状态 */
    contact,
    /** 卡边容器布局回调 */
    onLayout
  }
}

export function useGrain({ contact, index }: GrainProps) {
  return useAnimatedStyle(() => {
    if (!contact.value) return { opacity: 0 }
    const { x, delta, reach, strength } = contact.value
    const t = (delta + 0.14 - index * 0.035) / 0.88
    if (t <= 0 || t >= 1) return { opacity: 0 }
    const p = t * t * (3 - 2 * t)
    const side = index % 2 ? -1 : 1
    const distance = (0.95 - index * 0.13) * reach
    return {
      opacity: (0.72 - index * 0.055) * strength * Math.sin(t * Math.PI),
      transform: [
        { translateX: x + side * (2 + (distance - 2) * p) },
        { translateY: -0.5 - (index % 3) * Math.sin(p * Math.PI) },
        { scale: 0.95 - (index % 3) * 0.14 }
      ] as const
    }
  })
}
