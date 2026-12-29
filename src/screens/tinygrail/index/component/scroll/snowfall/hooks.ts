/*
 * @Author: czy0729
 * @Date: 2026-12-29 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 持仓卡片落雪与雪坡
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
import { useFrame } from '../hooks'
import {
  crumbPath,
  forecast,
  INTERVAL,
  MAX_DEPTH,
  SHAKE_DURATION,
  shakeSnow,
  snowDepth,
  snowPath,
  surfaceHeight,
  WIDTH
} from './utils'

import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import type { FlakeProps, Props, ShadeProps, SnowDrop } from './types'

export function useSnowTarget() {
  const shake = useSharedValue(0)
  const shakeSnowBank = useStableFn(() => {
    shake.value += 1
  })
  const top = useSharedValue(0)
  const trackWidth = useSharedValue(0)
  const offset = useSharedValue(0)
  const onTrackLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    top.value = nativeEvent.layout.y
    trackWidth.value = nativeEvent.layout.width
  })
  const onTrackScroll = useStableFn(({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.value = nativeEvent.contentOffset.y
  })
  const pull = useDerivedValue(() => Math.max(0, -offset.value))
  const visible = useDerivedValue(() =>
    Math.max(0, 1 - Math.max(0, offset.value) / MAX_DEPTH)
  )
  const target = useDerivedValue(() => ({
    shake: shake.value,
    trackWidth: trackWidth.value,
    pull: pull.value,
    edge: top.value + pull.value,
    visible: visible.value
  }))
  return {
    /** 抖落持仓卡边积雪 */
    shakeSnowBank,
    /** 滚动轨迹目标状态 */
    target,
    /** 轨迹布局回调 */
    onTrackLayout,
    /** 轨迹滚动回调 */
    onTrackScroll
  }
}

export function useSnow({ clock, target }: Props) {
  const [seed] = useState(() => Math.floor(Math.random() * 100000))
  const width = useSharedValue(0)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  const round = useDerivedValue(() => Math.floor(clock.value / INTERVAL))
  const weather = useDerivedValue(() => forecast(seed, round.value))
  const frame = useDerivedValue(() => Math.floor(clock.value / 100) * 100)
  const retained = useSharedValue<Record<number, number>>({})
  const drop = useSharedValue<SnowDrop | null>(null)
  const depth = useDerivedValue(() => snowDepth(frame.value, weather.value.events, retained.value))
  const fall = useFrame(clock, 33)
  useAnimatedReaction(
    () => target.value.shake,
    (shake, previous) => {
      if (previous === null || shake === previous || !width.value || !target.value.visible) return
      const before = depth.value
      if (Math.max(...before) < 0.2) return
      const events = weather.value.events
      const next = shakeSnow(frame.value, events, retained.value)
      drop.value = { start: fall.value, before, after: snowDepth(frame.value, events, next) }
      retained.value = next
    }
  )
  const elapsed = useDerivedValue(() =>
    drop.value ? Math.min(SHAKE_DURATION, fall.value - drop.value.start) : SHAKE_DURATION
  )
  const crumbs = useAnimatedProps(() => {
    const burst = drop.value
    const time = elapsed.value
    if (!burst || time < 0 || time >= SHAKE_DURATION) return { d: 'M0 0', opacity: 0 }
    return {
      d: crumbPath(time, burst.before, burst.after),
      opacity: Math.min(1, (SHAKE_DURATION - time) / 260)
    }
  })
  const slope = useAnimatedProps(() => ({
    d: snowPath(depth.value),
    opacity: Math.min(1, Math.max(...depth.value) / 2)
  }))
  const position = useAnimatedStyle(() => ({
    opacity: target.value.visible,
    transform: [{ translateY: target.value.edge - (1 - target.value.visible) * MAX_DEPTH }]
  }))
  return {
    /** 飘雪时钟 */
    clock: fall,
    /** 滚动轨迹目标状态 */
    target,
    /** 卡片宽度 */
    width,
    /** 降雪预报 */
    weather,
    /** 积雪深度 */
    depth,
    /** 容器布局回调 */
    onLayout,
    /** 雪坡路径 */
    slope,
    /** 抖落的碎雪 */
    crumbs,
    /** 卡边容器动画 */
    position
  }
}

export function useShade({ depth, width, x, radius }: ShadeProps) {
  return useAnimatedStyle(() => {
    if (!width.value) return { opacity: 0 }
    const height = surfaceHeight(depth.value, x)
    const scale = width.value / WIDTH
    return {
      opacity: 0.32 * (1 - Math.exp(-height / 4)),
      transform: [
        { translateX: x * width.value - 70 },
        { translateY: MAX_DEPTH + height * 0.42 - 8 },
        { scaleX: (radius * (0.55 + height / MAX_DEPTH) * scale) / 70 },
        { scaleY: (1 + height * 0.48) / 8 }
      ] as const
    }
  })
}

export function useFlake({ clock, target, width, weather, depth, index }: FlakeProps) {
  return useAnimatedStyle(() => {
    const time = clock.value
    const events = weather.value.falling[index]
    const event = events[0] && events[0].start <= time ? events[0] : events[1]
    if (!event || time >= event.landing || !width.value) return { opacity: 0 }
    const progress = (time - event.start) / event.duration
    const { edge, visible } = target.value
    const sway = Math.sin(progress * 8 + event.phase) * 16 + Math.sin(time / 2300) * 12
    const height = surfaceHeight(depth.value, event.x) * visible
    return {
      opacity: Math.min(0.95, visible + (1 - progress) * 5),
      transform: [
        { translateX: width.value * event.x + (event.drift + sway) * (1 - progress) },
        { translateY: progress * (edge - height + (6 - event.size) / 2) },
        { scale: event.size / 6 }
      ] as const
    }
  })
}
