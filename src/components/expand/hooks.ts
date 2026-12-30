/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 02:30:01
 *
 * 单向展开、内容测高与遮罩退场
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { Easing, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { feedback, isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'

import type { LayoutChangeEvent, ViewStyle } from 'react-native'
import type { ExpandPhase, UseExpandOptions } from './types'

export function useExpand(limit: number, { mode, children, onExpand, onPress }: UseExpandOptions) {
  const always = mode === 'always'
  const lazy = typeof children === 'function'
  const [phase, setPhase] = useState<ExpandPhase>('idle')
  const [overflow, setOverflow] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [measured, setMeasured] = useState(false)
  const [measureKey, setMeasureKey] = useState(0)
  const contentHeight = useRef(0)
  const laidOut = useRef(false)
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

  const checkOverflow = useStableFn(() => {
    const next = contentHeight.current
    if (always || requested.current) return
    setOverflow(next > limit)
    // 预览放得下时改测全文，后续裁切不再切回预览。
    if (lazy && laidOut.current && !loaded && next <= limit) {
      setLoaded(true)
      setMeasured(false)
      setMeasureKey(key => key + 1)
    }
  })

  useLayoutEffect(() => {
    if (requested.current) return
    height.value = limit
    checkOverflow()
  }, [always, lazy, limit, height, checkOverflow])

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height
    if (phase === 'expanded' || next < 0) return
    laidOut.current = true
    const changed = next !== contentHeight.current
    if (changed) contentHeight.current = next
    if (!measured) setMeasured(true)
    if (!requested.current) checkOverflow()
    else if (changed && next > 0) animateHeight(next)
  })

  const collapsed = phase === 'idle' && (always || overflow)
  const measuring = phase !== 'expanded' && (always || phase !== 'idle' || !measured || overflow)
  const full = !lazy || loaded || phase !== 'idle'
  const handlePress = useStableFn(() => {
    if (!collapsed || requested.current) return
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

  const openingStyle = useAnimatedStyle<ViewStyle>(() => ({
    height: released.value ? undefined : height.value
  }))
  const showOverlay = collapsed || phase === 'opening'
  const containerStyle =
    phase !== 'idle'
      ? openingStyle
      : collapsed || !measured || overflow
      ? { height: limit }
      : undefined
  const maskStyle = useAnimatedStyle(() => ({ opacity: mask.value }))
  const arrowStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, (arrow.value - 0.1) / 0.9),
    transform: [{ translateY: (1 - arrow.value) * 4 }]
  }))

  return {
    phase,
    collapsed,
    showOverlay,
    measuring,
    measureKey,
    full,
    containerStyle,
    maskStyle,
    arrowStyle,
    handleLayout,
    handlePress
  }
}
