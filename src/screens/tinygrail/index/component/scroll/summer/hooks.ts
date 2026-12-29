/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月行、云层、河流与近景草间萤火
 */
import { useState } from 'react'
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { currentAt, moonAt, moonlightAt, reflectionsAt, weather, windowsAt } from './landscape'

import type { LayoutChangeEvent } from 'react-native'
import type { CloudProps, FlyProps, GrassProps, PerchState, Props, StarProps } from './types'

export function useLandscape({ clock, still }: Pick<Props, 'clock' | 'still'>) {
  const [sky] = useState(weather)
  const start = useSharedValue(-1)
  const viewport = useSharedValue({ width: 0, height: 0 })
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout
    viewport.value = { width, height }
  })
  useAnimatedReaction(
    () => (still ? -1 : clock.value),
    now => {
      if (now < 0 || start.value < 0 || start.value > now) start.value = now
    }
  )
  const time = useDerivedValue(() =>
    start.value < 0 ? 0 : Math.floor((clock.value - start.value) / 33) * 33
  )
  const seconds = useDerivedValue(() => Math.floor(time.value / 66) * 0.066)
  const slow = useSharedValue(0)
  useAnimatedReaction(
    () => Math.floor(seconds.value * 5) / 5,
    now => {
      if (now !== slow.value) slow.value = now
    }
  )
  const moon = useDerivedValue(() => moonAt(slow.value, sky, still))
  const moonStyle = useAnimatedStyle(() => {
    const { width, height } = viewport.value
    const { cx, cy, opacity } = moon.value
    return {
      opacity: width && height ? opacity : 0,
      transform: [{ translateX: (cx * width) / 432 }, { translateY: (cy * height) / 400 }] as const
    }
  })
  const flow = useAnimatedProps(() => ({ d: currentAt(seconds.value, sky) }))
  const silver = useAnimatedProps(() => ({
    d: moonlightAt(seconds.value, moon.value.cx, sky.phase),
    opacity: moon.value.opacity * 0.63
  }))
  const lights = useAnimatedProps(() => ({
    d: reflectionsAt(seconds.value + sky.phase),
    opacity: 0.48
  }))
  const windows = useAnimatedProps(() => ({
    d: windowsAt(slow.value, sky.windows, still)
  }))
  return {
    /** 场景运行时间 */
    time,
    /** 场景秒帧 */
    seconds,
    /** 慢速时钟 */
    slow,
    /** 天气参数 */
    sky,
    /** 容器布局回调 */
    onLayout,
    /** 月亮位置与可见度 */
    moon,
    /** 月亮位移 */
    moonStyle,
    /** 河流路径 */
    flow,
    /** 月光倒影 */
    silver,
    /** 岸边灯火倒影 */
    lights,
    /** 远处屋子灯火 */
    windows
  }
}

export function useStar({ clock, star }: StarProps) {
  return useAnimatedProps(() => {
    const wave = Math.sin((clock.value / star.period) * Math.PI * 2 + star.phase)
    return { opacity: star.opacity * (0.72 + 0.28 * wave) }
  })
}

export function useCloud({ seconds, sky, near, index, moon, slow }: CloudProps) {
  const phase = sky.phase + index * 2.4 + (near ? 1.2 : 0)
  const motion = useAnimatedStyle(() => {
    const t = seconds.value
    const drift = t * sky.wind * (near ? 1.64 : 1) + 5 * Math.sin(t * 0.16 + sky.phase)
    return {
      transform: [
        { translateX: ((index * 189 + 80 + phase * 7 + drift) % 756) - 176 },
        { translateY: (near ? 156 : 123) + 24 * Math.sin(phase) + 2 * Math.sin(t * 0.12 + phase) }
      ] as const
    }
  })
  const glow = useAnimatedProps(() => {
    const t = slow.value
    const drift = t * sky.wind * (near ? 1.64 : 1) + 5 * Math.sin(t * 0.16 + sky.phase)
    const x = ((index * 189 + 80 + phase * 7 + drift) % 756) - 176
    const y = (near ? 156 : 123) + 24 * Math.sin(phase) + 2 * Math.sin(t * 0.12 + phase)
    const m = moon.value
    const dx = m.cx - (x + 74)
    const dy = m.cy - (y - 12)
    const closeness = Math.max(0, Math.min(1, (118 - Math.sqrt(dx * dx + dy * dy)) / 82))
    return { opacity: m.opacity * closeness * closeness * (near ? 0.26 : 0.38) }
  })
  return { motion, glow }
}

export function useGrass({ clock, wind, side }: GrassProps) {
  const direction = side === 'left' ? 1 : -1
  const [phase] = useState(() => Math.random() * 3)
  return useAnimatedStyle(() => {
    const t = clock.value / 1000 + phase
    const { pull, release } = wind.value
    const age = Math.max(0, clock.value - release)
    const bounce = age < 900 ? Math.sin(age / 78) * Math.exp(-age / 260) * 9 : 0
    const sway = 4 * Math.sin(t * 1.4 + direction) + 1.7 * Math.sin(t * 2.6)
    return {
      transform: [
        { translateY: pull * 7 },
        { rotate: `${sway + direction * (pull * 24 - bounce)}deg` }
      ] as const
    }
  })
}

export function useFirefly({ clock, wind, fly }: FlyProps) {
  const { height, size, lift, delay } = fly
  const [phase] = useState(() => fly.phase + Math.random() * 2)
  const [perch] = useState<PerchState>(() => ({
    enabled: Math.random() < 0.55,
    period: 16000 + Math.random() * 16000,
    offset: Math.random() * 16000,
    duration: 2600 + Math.random() * 1800,
    x: (Math.random() - 0.5) * 6,
    height: height * 0.5 + 3 + Math.random() * 5
  }))
  return useAnimatedStyle(() => {
    const now = clock.value
    const t = now / 1000
    const { release, pull } = wind.value
    const age = now - release - delay
    let flight = 0
    if (age >= 0 && age < 2550) {
      const progress = age / 2550
      flight = Math.sin(Math.PI * Math.sqrt(progress)) ** 2
    }
    const drift = 5 * Math.sin(t * 0.87 + phase) + 3 * Math.cos(t * 1.53 - phase)
    const float = 3 * Math.cos(t * 1.2 + phase) + 2 * Math.sin(t * 1.83 + phase)
    const pulse = (1 + Math.cos(t * (1.7 + size) + phase)) / 2
    let settle = 0
    if (perch.enabled) {
      const local = (now + perch.offset) % perch.period
      if (local < perch.duration) {
        const edge = Math.min(1, Math.min(local, perch.duration - local) / 550)
        settle = edge * edge * (3 - 2 * edge) * (1 - Math.min(1, flight * 1.5))
      }
    }
    if (!settle) {
      return {
        opacity: Math.min(1, 0.24 + 0.72 * pulse ** 2 + flight * 0.55),
        transform: [
          { translateX: drift },
          { translateY: float - height - flight * lift + pull * 4 },
          { scale: size * (0.85 + pulse * 0.25) }
        ] as const
      }
    }
    const restShine = 0.38 + 0.5 * (0.5 + 0.5 * Math.sin(t + phase))
    return {
      opacity:
        Math.min(1, 0.24 + 0.72 * pulse ** 2 + flight * 0.55) * (1 - settle) + restShine * settle,
      transform: [
        { translateX: drift * (1 - settle) + perch.x * settle },
        {
          translateY:
            (float - height - flight * lift) * (1 - settle) - perch.height * settle + pull * 4
        },
        { scale: size * (0.85 + pulse * 0.25) }
      ] as const
    }
  })
}
