/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 开关按压和拖动预览
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { I18nManager, PanResponder } from 'react-native'
import { Easing, interpolateColor, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { timing } from '@utils'
import useActive from '@utils/hooks/useActive'
import useStableFn from '@utils/hooks/useStableFn'
import { useSwitch } from './hooks'
import { dragProgress, dragTarget, geometry, gestureAxis } from './utils'
import { ANIMATION_DURATION, HANDLER_SCALE } from './ds'

import type { PanResponderGestureState } from 'react-native'
import type { Props } from './types'

export function useTrack(props: Props) {
  const { checked, busy, disabled, onChange } = useSwitch(props)
  const { width, height, thumbWidth, thumbHeight, travel } = geometry(props.width, props.height)
  const {
    backgroundActive,
    backgroundInactive,
    circleColorActive = 'white',
    circleColorInactive = 'white'
  } = props
  const active = useActive()
  const rtl = I18nManager.isRTL
  const progress = useSharedValue(Number(checked))
  const stretch = useSharedValue(0)
  const gesture = useRef<'tap' | 'drag' | null>(null)

  const animate = useStableFn((target: number, duration: number) =>
    timing(target, { duration, easing: Easing.out(Easing.quad) })
  )
  const reset = useStableFn((duration: number = 120) => {
    gesture.current = null
    stretch.value = animate(0, duration)
    progress.value = animate(Number(checked), duration)
  })
  useLayoutEffect(() => {
    reset(ANIMATION_DURATION)
  }, [checked, disabled, active, width, height, rtl, reset])

  const available = useStableFn(() => active && !disabled)
  const grant = useStableFn(() => {
    if (!available()) return
    gesture.current = 'tap'
    stretch.value = animate(1, 80)
  })
  const move = useStableFn(({ dx, dy, numberActiveTouches }: PanResponderGestureState) => {
    if (!gesture.current) return
    if (numberActiveTouches > 1 || !available()) return reset()
    if (gesture.current === 'tap') {
      const axis = gestureAxis(dx, dy)
      if (axis === 'vertical') return reset()
      if (axis !== 'horizontal') return
      gesture.current = 'drag'
    }
    progress.value = dragProgress(checked, dx, travel, rtl)
  })
  const release = useStableFn((state: PanResponderGestureState) => {
    move(state)
    if (!gesture.current) return
    const next =
      gesture.current === 'tap'
        ? !checked
        : dragTarget(dragProgress(checked, state.dx, travel, rtl), checked)
    reset(next === checked ? 120 : ANIMATION_DURATION)
    onChange(next)
  })
  const activate = useStableFn(() => {
    if (available()) onChange(!checked)
  })
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: event => available() && event.nativeEvent.touches.length === 1,
      onShouldBlockNativeResponder: () => false,
      onPanResponderGrant: grant,
      onPanResponderStart: event => {
        if (event.nativeEvent.touches.length > 1) reset()
      },
      onPanResponderMove: (_event, state) => move(state),
      onPanResponderRelease: (_event, state) => release(state),
      onPanResponderTerminationRequest: () => gesture.current !== 'drag',
      onPanResponderTerminate: () => reset()
    })
  )

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor:
      typeof backgroundActive === 'string' && typeof backgroundInactive === 'string'
        ? interpolateColor(progress.value, [0, 1], [backgroundInactive, backgroundActive])
        : progress.value > 0.5
        ? backgroundActive
        : backgroundInactive
  }))
  const thumbStyle = useAnimatedStyle(() => {
    const extra = Math.min(travel, thumbWidth * (HANDLER_SCALE - 1)) * stretch.value
    const size = thumbHeight + 2 * stretch.value
    return {
      width: thumbWidth + extra,
      height: size,
      borderRadius: size / 2,
      backgroundColor: progress.value > 0.5 ? circleColorActive : circleColorInactive,
      transform: [{ translateX: (rtl ? -1 : 1) * progress.value * (travel - extra) }]
    }
  })
  return {
    checked,
    busy,
    disabled,
    width,
    height,
    panHandlers: responder.panHandlers,
    trackStyle,
    thumbStyle,
    activate
  }
}
