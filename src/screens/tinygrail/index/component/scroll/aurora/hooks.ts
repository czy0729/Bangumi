/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 光幕与山谷共用首页时钟
 */
import { useState } from 'react'
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { RADIUS } from '@tinygrail/ui'
import { useFrame } from '../hooks'
import { gustAt, skyAt, snowSheet, SNOW_SPAN } from './utils'

import type { CornerProps, CurtainProps, PowderProps, Props } from './types'

export function useAurora({ clock, still, target }: Props) {
  const [seed] = useState(() => Math.random())
  const start = useSharedValue(-1)
  useAnimatedReaction(
    () => (still ? -1 : clock.value),
    now => {
      if (now < 0 || start.value < 0 || start.value > now) start.value = now
    }
  )
  const seconds = useDerivedValue(() =>
    start.value < 0 ? 0 : Math.floor((clock.value - start.value) / 33) * 0.033
  )
  const sky = useDerivedValue(() => skyAt(seconds.value, still ? 0 : seed, still))
  const width = useDerivedValue(() => target.value.trackWidth)
  const glow = useAnimatedStyle(() => ({
    opacity: sky.value.wave,
    transform: [{ translateX: (sky.value.x * width.value) / 432 }]
  }))
  return {
    /** 极光天空状态 */
    sky,
    /** 光晕动画 */
    glow,
    /** 场景秒帧 */
    seconds,
    /** 场景起始时刻 */
    start
  }
}

export function usePowder({ seconds, start, wind, still, layer }: PowderProps) {
  const { delay, phase, drift, lift, tilt, base, gain } = layer
  return useAnimatedStyle(() => {
    const t = seconds.value
    const gust = still ? 0 : gustAt(t * 1000 + start.value - wind.value.release - delay, wind.value.pull)
    const sway = still ? 0 : 1
    return {
      opacity: base + gust * gain,
      transform: [
        { translateX: sway * 12 * Math.sin(t * 0.46 + phase) + gust * 15 * drift },
        { translateY: sway * 5 * Math.sin(t * 0.68 + phase * 1.7) - gust * 47 * lift },
        {
          rotate: `${sway * Math.sin(t * 0.53 + phase * 0.8) * 0.025 + gust * 0.07 * tilt}rad`
        }
      ] as const
    }
  })
}

export function useCurtain({ sky, far }: CurtainProps) {
  return useAnimatedStyle(() => {
    const { drift, wave } = sky.value
    const t = far ? -drift * 0.63 : drift
    return {
      opacity: (far ? 0.35 : 0.63) + wave * 0.3 + Math.sin(far ? t + 2 : t) * 0.06,
      transform: [
        { translateX: Math.sin(t) * 12 },
        { translateY: Math.sin(t * 1.32) * 6 - wave * 9 },
        { skewX: `${Math.sin(t * 0.82) * 0.035}rad` },
        { scaleY: 1 + Math.sin(t * 1.17) * 0.1 + wave * 0.08 }
      ] as const
    }
  })
}

export function useGutters({ clock, target }: Pick<Props, 'clock' | 'target'>) {
  const top = useDerivedValue(() => Math.max(0, target.value.edge - target.value.pull - 72))
  const area = useAnimatedStyle(() => ({ top: top.value }))
  const [sheets] = useState(() => ({ left: snowSheet(), right: snowSheet() }))
  const frame = useFrame(clock, 33)
  const left = useSheet(frame, sheets.left)
  const right = useSheet(frame, sheets.right)
  return {
    /** 卡边容器位置 */
    area,
    /** 左侧雪幕 */
    left,
    /** 右侧雪幕 */
    right,
    /** 雪幕参数 */
    sheets
  }
}

function useSheet(clock: Props['clock'], { speed, phase }: ReturnType<typeof snowSheet>) {
  return useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.sin(clock.value / 2300 + phase) * 2 },
      { translateY: (clock.value * speed) % SNOW_SPAN }
    ] as const
  }))
}

export function useCorner({ clock, wind, row }: CornerProps) {
  const [seed] = useState(() => Math.random())
  const period = 13000 + seed * 6000
  const inset = RADIUS.lg
  const frame = useDerivedValue(() => {
    const time = Math.floor((clock.value + seed * period) / 40) * 40
    return time % period < 4100 ? time : -1
  })
  return useAnimatedStyle(() => {
    const time = frame.value
    if (time < 0) return { opacity: 0 }
    const cycle = Math.floor(time / period)
    const angle = seed * 63 + cycle * 2.4
    const elapsed = time % period
    const side = Math.sin(angle) < 0 ? -1 : 1
    const left = side < 0 ? ('0%' as const) : ('100%' as const)
    const fall = Math.min(1, elapsed / 2600)
    const gust = gustAt(time - seed * period - wind.value.release, wind.value.pull)
    const landing = inset + 3 + 5 * Math.cos(angle * 1.7)
    return {
      left,
      opacity: Math.min(1, elapsed / 850, (4100 - elapsed) / 1100) * 0.32,
      transform: [
        {
          translateX:
            side * ((1 - fall) * (23 + 5 * Math.sin(fall * 8 + angle)) - landing + gust * 12)
        },
        { translateY: (fall - 1) * 48 - gust * (19 + row * 2) },
        { scaleX: 1 + Math.max(0, Math.min(1, (elapsed - 2600) / 450)) * (1 - gust) }
      ] as const
    }
  })
}
