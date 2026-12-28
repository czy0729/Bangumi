/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 单向展开、内容测高与遮罩退场
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { Easing, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { feedback, isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'

import type { LayoutChangeEvent, ViewStyle } from 'react-native'
import type { ExpandPhase, UseExpandOptions } from './types'

export function useExpand(
  limit: number,
  { checkLayout = true, onExpand, onPress }: UseExpandOptions
) {
  const [phase, setPhase] = useState<ExpandPhase>(checkLayout ? 'initial' : 'collapsed')
  const contentHeight = useRef(0)
  const requested = useRef(false)
  const sequence = useRef(0)
  const height = useSharedValue(limit)
  const mask = useSharedValue(1)
  const arrow = useSharedValue(1)
  const released = useSharedValue(false)

  const finish = useStableFn(() => {
    released.value = true
    setPhase('expanded')
  })

  useLayoutEffect(() => {
    return () => {
      sequence.current = 0
    }
  }, [])

  const animateHeight = useStableFn((target: number) => {
    const id = ++sequence.current
    const distance = Math.abs(target - limit)
    const duration = Math.min(320, Math.max(180, Math.round(120 + 6.3 * Math.sqrt(distance))))
    height.value = timing(target, { duration, easing: Easing.bezier(0.2, 0, 0, 1) }, finished => {
      if (finished && id === sequence.current) finish()
    })
  })

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height
    if (phase === 'expanded' || next <= 0 || next === contentHeight.current) return
    const first = !contentHeight.current
    contentHeight.current = next
    if (requested.current) {
      animateHeight(next)
    } else if (first) {
      if (checkLayout && next <= limit) {
        requested.current = true
        finish()
        onExpand?.()
      } else {
        setPhase('collapsed')
      }
    }
  })

  const handlePress = useStableFn(() => {
    if (requested.current) return
    feedback(true)
    if (onPress) return onPress()

    requested.current = true
    if (isAnimationDisabled()) {
      finish()
    } else {
      setPhase('opening')
      const id = ++sequence.current
      arrow.value = timing(0, { duration: 100, easing: Easing.linear })
      mask.value = timing(0, { duration: 130 }, finished => {
        // 懒加载前后等高时不会再触发 onLayout。
        if (finished && id === sequence.current) finish()
      })
      if (contentHeight.current > limit) animateHeight(contentHeight.current)
    }
    onExpand?.()
  })

  const containerStyle = useAnimatedStyle<ViewStyle>(() => ({
    maxHeight: released.value ? undefined : height.value,
    minHeight: released.value || checkLayout ? undefined : height.value
  }))
  const maskStyle = useAnimatedStyle(() => ({ opacity: mask.value }))
  const arrowStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, (arrow.value - 0.1) / 0.9),
    transform: [{ translateY: (1 - arrow.value) * 4 }]
  }))

  return { phase, containerStyle, maskStyle, arrowStyle, handleLayout, handlePress }
}
