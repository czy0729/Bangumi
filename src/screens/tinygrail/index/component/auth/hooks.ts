/*
 * @Author: czy0729
 * @Date: 2026-12-27 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 *
 * 首页头像圆环动效
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import {
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue
} from 'react-native-reanimated'
import { useActive, useStableFn } from '@utils/hooks'

import type { LayoutChangeEvent } from 'react-native'
import type { FrameInfo } from 'react-native-reanimated'
import type { CoverSize } from './types'

const CYCLE = 96000
const TAU = Math.PI * 2
const FALL = 2600
const LIGHT_TURNS = 3
let entered = false

function nextShower(previous: number) {
  'worklet'
  return {
    start: previous ? previous + 12000 + Math.random() * 8000 : 5000 + Math.random() * 3000,
    top: 0.08 + Math.random() * 0.16,
    drop: 0.22 + Math.random() * 0.13,
    delay: Math.random() < 0.25 ? 250 + Math.random() * 260 : 0
  }
}

function meteorStyle(
  elapsed: number,
  shower: ReturnType<typeof nextShower>,
  cover: CoverSize,
  companion: boolean
) {
  'worklet'
  const { top, drop, delay } = shower
  const t = (elapsed - (companion ? delay : 0)) / FALL
  if ((companion && !delay) || t <= 0 || t >= 1) return { opacity: 0 }

  // 星头从右侧画外进入，左侧留出完整的 64 点拖尾。
  const dx = cover.width + 6 + 64
  const dy = cover.height * drop
  return {
    opacity: (companion ? 0.38 : 0.58) * Math.min(1, t * 6, (1 - t) * 6),
    transform: [
      { translateX: cover.width + 6 - dx * t },
      { translateY: cover.height * (top + (companion ? 0.08 : 0)) + dy * t },
      { rotate: `${-Math.atan2(dy, dx)}rad` },
      { scale: companion ? 0.68 : 1 }
    ] as const
  }
}

function reveal(time: number, start: number, end: number) {
  'worklet'
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)))
  return 1 - (1 - t) ** 3
}

export function useGemSheen(clock: ReturnType<typeof useRingAnimation>['clock']) {
  const progress = useDerivedValue(() => {
    const elapsed = (clock.value % 12500) - 4600
    return elapsed > 0 && elapsed < 1450 ? elapsed / 1450 : 0
  })
  return useAnimatedProps(() => {
    const t = progress.value
    return { strokeDashoffset: 420 - 360 * t, opacity: Math.sin(Math.PI * t) * 0.36 }
  })
}

export function useRingAnimation(enabled: boolean) {
  const active = useActive()
  const initialReduceMotion = useReducedMotion()
  const [reduceMotion, setReduceMotion] = useState(initialReduceMotion)
  const allowed = enabled && !reduceMotion
  const visited = useRef(false)
  const wasAllowed = useRef(allowed)
  const replay = useRef(false)
  const entry = useSharedValue(allowed && !entered ? 0 : 1)
  const clock = useSharedValue(0)
  const phase = useDerivedValue(() => ((clock.value % CYCLE) / CYCLE) * TAU)
  const [firstShower] = useState(() => nextShower(0))
  const shower = useSharedValue(firstShower)

  useEffect(() => {
    if (!enabled) return

    let pending = true
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      pending = false
      setReduceMotion(value)
    })
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (pending) setReduceMotion(value)
    })
    return () => {
      pending = false
      subscription.remove()
    }
  }, [enabled])

  const tick = useCallback(
    ({ timeSincePreviousFrame }: FrameInfo) => {
      'worklet'
      if (!timeSincePreviousFrame) return
      const dt = Math.min(timeSincePreviousFrame, 64)
      if (entry.value < 1) entry.value = Math.min(1, entry.value + dt / 1500)
      clock.value += dt
      if (clock.value >= shower.value.start + FALL + shower.value.delay) {
        shower.value = nextShower(shower.value.start)
      }
    },
    [clock, entry, shower]
  )
  const frame = useFrameCallback(tick, false)

  useEffect(() => {
    if (allowed && !wasAllowed.current) replay.current = true
    wasAllowed.current = allowed
    if (!allowed) {
      replay.current = false
      clock.value = 0
      entry.value = 1
      return
    }
    if (!active) return
    if (!visited.current) {
      visited.current = true
      if (entered) entry.value = 1
      entered = true
    }
    if (replay.current) {
      replay.current = false
      clock.value = 0
      entry.value = 0
      shower.value = firstShower
    }

    frame.setActive(true)
    return () => frame.setActive(false)
  }, [active, allowed, clock, entry, firstShower, frame, shower])

  const inner = useAnimatedStyle(() => {
    const open = reveal(entry.value, 0, 0.62)
    return {
      opacity: open,
      transform: [
        { rotate: `${-1.25 * phase.value + 0.42 * (1 - open)}rad` },
        { scale: 0.68 + 0.32 * open }
      ] as const
    }
  })
  const orbit = useAnimatedStyle(() => {
    const open = reveal(entry.value, 0.14, 0.78)
    return { opacity: open, transform: [{ scale: 0.8 + 0.2 * open }] }
  })
  const outer = useAnimatedStyle(() => {
    const open = reveal(entry.value, 0.26, 1)
    return {
      opacity: open,
      transform: [
        { rotate: `${phase.value - 0.32 * (1 - open)}rad` },
        { scale: 0.84 + 0.16 * open }
      ] as const
    }
  })
  const light = useAnimatedStyle(() => {
    const angle = phase.value * LIGHT_TURNS - Math.PI / 4
    // 阵眼间隔 45°，流光与阵眼重合时达到峰值。
    const pulse = ((1 + Math.cos(angle * 8)) / 2) ** 6
    return {
      opacity: reveal(entry.value, 0.48, 1) * (0.56 + 0.44 * pulse),
      transform: [{ rotate: `${angle}rad` }]
    }
  })

  const crossing = useDerivedValue(() => {
    const angle = phase.value * LIGHT_TURNS + Math.PI / 4
    return Math.min(1, (angle % Math.PI) / (Math.PI / 8))
  })
  const glow = useAnimatedStyle(() => {
    const t = crossing.value
    return {
      opacity: t < 1 ? 0.62 * Math.sin(Math.PI * t) : 0,
      transform: [{ scaleX: (88 + 50 * (1 - (1 - t) ** 2)) / 94 }]
    }
  })

  const cover = useSharedValue({ width: 0, height: 0 })
  const onCoverLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout
    cover.value = { width, height }
  })
  const elapsed = useDerivedValue(() => Math.max(0, clock.value - shower.value.start))
  const meteor = useAnimatedStyle(() =>
    meteorStyle(elapsed.value, shower.value, cover.value, false)
  )
  const companion = useAnimatedStyle(() =>
    meteorStyle(elapsed.value, shower.value, cover.value, true)
  )

  const breath = useAnimatedStyle(() => ({
    opacity: 0.3 * (1 - Math.cos(phase.value * 6))
  }))
  const ring = useMemo(
    () => ({ outer, inner, orbit, light, glow }),
    [outer, inner, orbit, light, glow]
  )
  return {
    /** 头像光环动画 */
    ring,
    /** 是否允许播放动画 */
    allowed,
    /** 首页共享时钟 */
    clock,
    /** 背景呼吸动画 */
    breath,
    /** 流星动画 */
    meteors: [meteor, companion],
    /** 封面布局回调 */
    onCoverLayout
  }
}
