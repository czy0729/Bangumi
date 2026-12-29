/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 电车经过、尾风与持仓卡边落花
 */
import { useState } from 'react'
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { RADIUS } from '@tinygrail/ui'
import { MAX_DEPTH } from '../snowfall/utils'
import {
  ARRIVAL,
  bloom,
  lampOpacity,
  LEAVE,
  LIGHT_UP,
  PASS,
  passengers,
  pose,
  scatter,
  TRAIN_WIDTH,
  trainX,
  WAKE,
  wakePose
} from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Bloom, PetalProps, PlatformProps, Props, TrainProps, WakeProps } from './types'

export function usePassengers({ clock, departure, still }: PlatformProps) {
  const [initial] = useState(() => passengers())
  const waiting = useSharedValue(initial)
  useAnimatedReaction(
    () => {
      if (still) return false
      const age = clock.value - departure.value
      return age >= ARRIVAL && age < LEAVE
    },
    (stopped, previous) => {
      if (stopped && previous === false) waiting.value = passengers(waiting.value)
    }
  )
  return useAnimatedProps(() => ({ d: waiting.value.join('') }))
}

export function useTrain({ clock, target, release, departure, still }: TrainProps) {
  useAnimatedReaction(
    () => clock.value,
    (now, previous) => {
      if (previous == null || now < previous || !now) departure.value = now + 1800
      else if (now >= departure.value + PASS + WAKE) {
        departure.value = now + 24000 + Math.random() * 18000
      }
    }
  )
  useAnimatedReaction(
    () => release.value,
    (at, previous) => {
      if (previous == null || at < 0 || at <= previous || still) return
      const age = at - departure.value
      if (age < 0 || age >= PASS) {
        departure.value = at
      } else if (age >= ARRIVAL && age < LEAVE - LIGHT_UP) {
        departure.value = at - LEAVE + Math.min(LIGHT_UP, age - ARRIVAL)
      }
    }
  )
  const motion = useAnimatedStyle(() => {
    const width = target.value.trackWidth
    const age = clock.value - departure.value
    if (!width || (!still && (age < 0 || age >= PASS))) return { opacity: 0 }
    const x = still ? (width - TRAIN_WIDTH) / 2 : trainX(age, width)
    return { opacity: 1, transform: [{ translateX: x }] }
  })
  const headlight = useAnimatedStyle(() => {
    const width = target.value.trackWidth
    const age = clock.value - departure.value
    if (!width || (!still && (age < 0 || age >= PASS))) return { opacity: 0 }
    const x = still ? (width - TRAIN_WIDTH) / 2 : trainX(age, width)
    return {
      opacity: lampOpacity(still ? ARRIVAL + LIGHT_UP : age),
      transform: [{ translateX: x }]
    }
  })
  return {
    /** 电车位移 */
    motion,
    /** 车头灯 */
    headlight
  }
}

export function useWake({ clock, departure, target, width, index }: WakeProps) {
  return useAnimatedStyle(() => {
    const { edge, trackWidth, visible } = target.value
    if (!width.value || !trackWidth || !visible) return { opacity: 0 }
    const p = wakePose(clock.value - departure.value, index, width.value, trackWidth)
    if (!p) return { opacity: 0 }
    return {
      opacity: p.opacity * visible,
      transform: [
        { translateX: p.x },
        { translateY: edge - (1 - visible) * MAX_DEPTH + p.y },
        { rotate: `${p.tilt}deg` },
        { scale: 0.75 }
      ] as const
    }
  })
}

export function usePetals({ clock, release }: Props) {
  const width = useSharedValue(0)
  const plan = useSharedValue<Bloom | null>(null)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  useAnimatedReaction(
    () => clock.value,
    now => {
      if (!plan.value || now >= plan.value.next) plan.value = bloom(now)
    }
  )
  useAnimatedReaction(
    () => release.value,
    (at, previous) => {
      if (previous != null && at > previous && plan.value) plan.value = scatter(plan.value, at)
    }
  )
  return {
    /** 容器宽度 */
    width,
    /** 落花计划 */
    plan,
    /** 容器布局回调 */
    onLayout
  }
}

export function usePetal({ clock, target, width, plan, index }: PetalProps) {
  return useAnimatedStyle(() => {
    const petal = plan.value?.petals[index]
    if (!petal || !width.value) return { opacity: 0 }
    const { edge, visible } = target.value
    const p = pose(petal, clock.value, width.value, edge - (1 - visible) * MAX_DEPTH, RADIUS.lg)
    if (!p || edge <= 0) return { opacity: 0 }
    return {
      opacity: p.opacity * Math.max(visible, Math.min(1, (petal.land - clock.value) / 700)),
      transform: [
        { translateX: p.x },
        { translateY: p.y },
        { rotate: `${p.tilt}deg` },
        { scaleX: p.size },
        { scaleY: p.size * p.fold }
      ] as const
    }
  })
}
