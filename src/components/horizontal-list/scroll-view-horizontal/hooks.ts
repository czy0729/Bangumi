/*
 * @Author: czy0729
 * @Date: 2026-12-29 06:11:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 06:24:25
 *
 * 横向列表末端左拉
 */
import { useCallback, useMemo } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useDerivedValue,
  useScrollViewOffset,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated'
import { feedback, isAnimationDisabled, scheduleOnRN } from '@utils'
import { useStableFn } from '@utils/hooks'
import { getPullDistance, shouldOpenMore } from './utils'
import { HINT_WIDTH, PULL_THRESHOLD, SPRING } from './ds'

import type { LayoutChangeEvent } from 'react-native'
import type { ScrollViewInstance } from '@types'
import type { PullMoreProps } from './types'

export function usePullMore({ forwardRef, onLayout, onContentSizeChange, onMore }: PullMoreProps) {
  const disabled = isAnimationDisabled()
  const ref = useAnimatedRef<ScrollViewInstance>()
  const scrollX = useScrollViewOffset(ref)
  const width = useSharedValue(0)
  const contentWidth = useSharedValue(0)
  const end = useDerivedValue(() => Math.max(0, contentWidth.value - width.value))
  const distance = useSharedValue(0)
  const active = useSharedValue(false)
  const lastX = useSharedValue(0)
  const remaining = useSharedValue(0)
  const notified = useSharedValue(false)

  const connect = useCallback<PullMoreProps['forwardRef']>(
    (scrollTo, node) => {
      ref(node ?? null)
      forwardRef?.(scrollTo, node)
    },
    [forwardRef, ref]
  )
  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    width.value = event.nativeEvent.layout.width
    onLayout?.(event)
  })
  const handleContentSizeChange = useStableFn((w: number, h: number) => {
    contentWidth.value = w
    onContentSizeChange?.(w, h)
  })

  useAnimatedReaction(
    () => (active.value && distance.value > 0 ? end.value - scrollX.value : 0),
    gap => {
      if (gap > 1) scrollTo(ref, end.value, 0, false)
    }
  )

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .activeOffsetX([-8, 8])
      .failOffsetY([-10, 10])
      .onBegin(() => {
        'worklet'
        remaining.value = Math.max(0, end.value - scrollX.value)
      })
      .onStart(event => {
        'worklet'
        lastX.value = event.translationX
        if (!width.value || !contentWidth.value) return
        active.value = true
        notified.value = false
        distance.value = 0
      })
      .onUpdate(event => {
        'worklet'
        if (!active.value) return
        const delta = lastX.value - event.translationX
        lastX.value = event.translationX
        const gap = Math.max(0, end.value - scrollX.value)
        const current = distance.value
        const next = getPullDistance(current, delta, remaining.value, gap)
        remaining.value = gap
        distance.value = next
        if (current > 0 && next === 0) {
          remaining.value = Math.min(end.value, -delta - current)
          scrollTo(ref, end.value - remaining.value, 0, false)
        }
        if (!notified.value && next >= PULL_THRESHOLD) {
          notified.value = true
          scheduleOnRN(feedback, true)
        }
      })
      .onFinalize((_, success) => {
        'worklet'
        if (!active.value) return
        active.value = false
        if (!distance.value) return
        const open = shouldOpenMore(distance.value, success)
        distance.value = disabled ? 0 : withSpring(0, SPRING)
        if (open) scheduleOnRN(onMore)
      })

    return Gesture.Simultaneous(Gesture.Native(), pan)
  }, [
    active,
    contentWidth,
    disabled,
    distance,
    end,
    lastX,
    notified,
    onMore,
    ref,
    remaining,
    scrollX,
    width
  ])

  const offset = useDerivedValue(() => 84 * (1 - Math.exp(-distance.value / 80)))
  const ready = useDerivedValue(() => shouldOpenMore(distance.value, active.value))
  const listStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -offset.value }] }))
  const hintStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, (distance.value * 2) / PULL_THRESHOLD),
    transform: [{ translateX: Math.max(0, HINT_WIDTH - offset.value) }]
  }))
  const arrowStyle = useAnimatedStyle(() => {
    const angle = ready.value ? '180deg' : '0deg'
    return { transform: [{ rotate: disabled ? angle : withTiming(angle, { duration: 150 }) }] }
  })
  const arrowTintStyle = useAnimatedStyle(() => ({ opacity: ready.value ? 1 : 0 }))
  const labelTintStyle = useAnimatedStyle(() => ({ opacity: ready.value ? 1 : 0 }))

  return {
    connect,
    handleLayout,
    handleContentSizeChange,
    gesture,
    listStyle,
    hintStyle,
    arrowStyle,
    arrowTintStyle,
    labelTintStyle
  }
}
