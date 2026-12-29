/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 水岸定位与下拉阵雨
 */
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useFrame } from '../hooks'
import { litWindows, rainShift, ripples, splashPath, windAt } from './utils'
import { OVERLAP, TILE, WATER } from './styles'

import type { DerivedValue } from 'react-native-reanimated'
import type { Props } from './types'

function useSheet(frame: Props['clock'], near: boolean, strength: DerivedValue<number>) {
  return useAnimatedStyle(() => {
    const { x, y, skew } = rainShift(frame.value, TILE, near)
    return {
      opacity: (near ? 0.19 : 0.12) * (1 + 0.8 * strength.value),
      transform: [{ translateX: x }, { translateY: y }, { skewX: `${skew}rad` }] as const
    }
  })
}

export function useRain({ clock, wind, target }: Props) {
  const frame = useDerivedValue(() => Math.floor(clock.value / 33) * 33)
  const strength = useDerivedValue(() => {
    const { pull, release } = wind.value
    const age = frame.value - release
    return Math.max(pull, release < 0 ? 0 : Math.max(0, 1 - Math.max(0, age - 280) / 1310))
  })
  const horizon = useDerivedValue(() => Math.max(0, target.value.edge - target.value.pull - WATER))
  const sky = useAnimatedStyle(() => ({ height: horizon.value }))
  const pool = useAnimatedStyle(() => ({ top: horizon.value - OVERLAP }))
  const shower = useAnimatedStyle(() => ({ height: target.value.edge }))
  const far = useSheet(frame, false, strength)
  const near = useSheet(frame, true, strength)
  const start = useSharedValue(-2000)
  useAnimatedReaction(
    () => wind.value.pull > 0.06,
    (pulling, previous) => {
      if (pulling && !previous) start.value = clock.value
    }
  )
  const impact = useDerivedValue(() => {
    const release = wind.value.release
    return release - start.value > 760 ? release : start.value
  })
  const elapsed = useDerivedValue(() => Math.min(1750, frame.value - impact.value))
  const rings = useAnimatedProps(() => ({
    d: ripples(elapsed.value, impact.value) || 'M0 0',
    opacity: Math.max(0, Math.min(0.52, (1730 - elapsed.value) / 900))
  }))
  const breeze = useDerivedValue(() => windAt(frame.value).offset)
  const high = useAnimatedStyle(() => ({ transform: [{ translateX: breeze.value * 0.21 }] }))
  const low = useAnimatedStyle(() => ({
    transform: [
      { translateX: breeze.value * 0.38 },
      { translateY: 3 * Math.sin(frame.value / 6400) }
    ] as const
  }))
  const second = useDerivedValue(() => Math.floor(frame.value / 1000) * 1000)
  const lights = useDerivedValue(() => litWindows(second.value))
  const windows = useAnimatedProps(() => ({ d: lights.value }))
  const drift = useDerivedValue(() => windAt(frame.value - 780).offset)
  const surface = useAnimatedStyle(() => ({
    opacity: 0.5 + 0.08 * Math.sin(frame.value / 1450),
    transform: [
      { translateX: drift.value * 0.026 },
      { translateY: 0.7 * Math.sin(frame.value / 930) },
      { skewX: `${Math.sin(frame.value / 1300) * 0.03}rad` }
    ] as const
  }))
  const shimmer = useAnimatedStyle(() => ({
    opacity: 0.18 + 0.05 * Math.sin(frame.value / 950) + strength.value * 0.1,
    transform: [
      { translateX: drift.value * 0.16 },
      { translateY: Math.sin(frame.value / 770) }
    ] as const
  }))
  return {
    /** 雨幕天空高度 */
    sky,
    /** 积水层位置 */
    pool,
    /** 雨幕高度 */
    shower,
    /** 远景雨丝 */
    far,
    /** 近景雨丝 */
    near,
    /** 雨滴涟漪 */
    rings,
    /** 水面微光 */
    shimmer,
    /** 水面波动 */
    surface,
    /** 高空风偏移 */
    high,
    /** 低空气流偏移 */
    low,
    /** 建筑窗灯 */
    windows
  }
}

export function useSplash(clock: Props['clock'], index: number) {
  const path = useDerivedValue(() => splashPath(clock.value, index))
  return useAnimatedProps(() => ({ d: path.value || 'M0 0', opacity: path.value ? 0.43 : 0 }))
}

export function useGutters({ clock, target }: Pick<Props, 'clock' | 'target'>) {
  const frame = useFrame(clock, 33)
  const area = useAnimatedStyle(() => ({ top: target.value.edge }))
  const wind = useDerivedValue(() => windAt(frame.value).offset * 0.023)
  const west = useAnimatedStyle(() => ({
    transform: [{ translateX: wind.value }, { translateY: (frame.value * 0.115) % TILE }] as const
  }))
  const east = useAnimatedStyle(() => ({
    transform: [{ translateX: wind.value }, { translateY: (frame.value * 0.142) % TILE }] as const
  }))
  return {
    /** 卡边容器位置 */
    area,
    /** 西侧雨幕 */
    west,
    /** 东侧雨幕 */
    east
  }
}
