/*
 * @Author: czy0729
 * @Date: 2026-12-29 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 湖面来访与下拉惊飞
 */
import { useRef } from 'react'
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { ANDROID } from '@constants'
import { MAX_DEPTH } from '../snowfall/utils'
import { AFTERGLOW, flight, SPREAD, startle, visit, wash, wingScale } from './utils'

import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native'
import type { DerivedValue } from 'react-native-reanimated'
import type { Drop, Props, Visit, WaterProps } from './types'

export function useLakePull(refresh: () => Promise<unknown>) {
  const start = useRef(0)
  const drag = useSharedValue(0)
  const onTouchStart = useStableFn(({ nativeEvent }: GestureResponderEvent) => {
    start.current = nativeEvent.pageY
  })
  const onTouchMove = useStableFn(({ nativeEvent }: GestureResponderEvent) => {
    if (nativeEvent.pageY - start.current > 5) {
      start.current = Infinity
      drag.value++
    }
  })
  const onRefresh = useStableFn(() => {
    drag.value++
    return refresh()
  })
  const handlers = ANDROID && { onTouchStart, onTouchMove }
  return {
    /** 下拉信号 */
    drag,
    /** Android 下拉手势回调 */
    handlers,
    /** 下拉刷新回调 */
    onRefresh
  }
}

export function useShore({ clock, target, drag }: Props) {
  const width = useSharedValue(0)
  const plan = useSharedValue<Visit | null>(null)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  useAnimatedReaction(
    () => clock.value,
    now => {
      if (!width.value || target.value.visible < 1 || target.value.pull > 5) return
      if (!plan.value || now >= plan.value.next) plan.value = visit(now, width.value)
    }
  )
  useAnimatedReaction(
    () => drag.value + (target.value.pull > 5 ? 1 : 0),
    (signal, previous) => {
      if (previous == null || signal <= previous || target.value.visible < 1) return
      const current = plan.value
      if (current && !current.escape) {
        plan.value = startle(current, clock.value, width.value, target.value.pull)
      }
    }
  )
  const bank = useAnimatedStyle(() => {
    const { edge, visible } = target.value
    return {
      opacity: edge > 0 ? visible : 0,
      transform: [{ translateY: edge - (1 - visible) * MAX_DEPTH }]
    }
  })
  const pose = useDerivedValue(() => plan.value && flight(plan.value, clock.value))
  const insect = useAnimatedStyle(() => {
    if (!pose.value) return { opacity: 0 }
    const { x, y, opacity, tilt, turn } = pose.value
    return {
      opacity,
      transform: [
        { translateX: x },
        { translateY: y - (plan.value.escape ? target.value.pull : 0) },
        { scaleX: turn },
        { rotate: `${tilt}rad` }
      ] as const
    }
  })
  const wings = useAnimatedStyle(() => {
    if (!pose.value) return { opacity: 0 }
    return { opacity: 1, transform: [{ scaleY: wingScale(plan.value, clock.value) }] }
  })
  return {
    /** 卡边容器动画 */
    bank,
    /** 蜻蜓位姿 */
    insect,
    /** 蜻蜓翅膀 */
    wings,
    /** 来访计划 */
    plan,
    /** 容器布局回调 */
    onLayout
  }
}

export function useWater({ clock, plan, index }: WaterProps) {
  const drop = useDerivedValue(() => plan.value?.drops[index])
  const age = useDerivedValue(() =>
    drop.value ? Math.min(SPREAD + AFTERGLOW, Math.max(0, clock.value - drop.value.at)) : 0
  )
  const glow = useAnimatedStyle(() => {
    if (age.value <= SPREAD || !drop.value) return { opacity: 0 }
    const { opacity, width, height } = wash(age.value - SPREAD)
    return {
      opacity,
      transform: [{ translateX: drop.value.x }, { scaleX: width }, { scaleY: height }] as const
    }
  })
  const outer = useRipple(age, drop, 0)
  const inner = useRipple(age, drop, 330)
  return {
    /** 外圈水纹 */
    outer,
    /** 内圈水纹 */
    inner,
    /** 余晖 */
    glow
  }
}

function useRipple(age: DerivedValue<number>, drop: DerivedValue<Drop | undefined>, delay: number) {
  return useAnimatedStyle(() => {
    const p = (age.value - delay) / SPREAD
    if (!drop.value || p <= 0 || p >= 1.16) return { opacity: 0 }
    return {
      opacity: Math.min(1, p * 8, (1.16 - p) / 0.3) * (delay ? 0.62 : 0.95),
      transform: [{ translateX: drop.value.x }, { scale: 1 - (1 - Math.min(1, p)) ** 2 }] as const
    }
  })
}
