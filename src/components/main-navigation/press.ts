/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useContext, useLayoutEffect } from 'react'
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import useStableFn from '@utils/hooks/useStableFn'
import { MotionContext } from './context'

export function usePressMotion(active: boolean, toolbar: boolean = false) {
  const motion = useContext(MotionContext) && active
  const press = useSharedValue(0)
  const shade = useSharedValue(0)
  useLayoutEffect(() => {
    press.value = 0
    shade.value = 0
    return () => {
      cancelAnimation(press)
      cancelAnimation(shade)
    }
  }, [motion, active, press, shade])

  const onPressIn = useStableFn(() => {
    if (!motion) {
      shade.value = 1
      return
    }
    const config = { duration: toolbar ? 80 : 70, easing: Easing.bezier(0.2, 0, 0.4, 1) }
    press.value = withTiming(1, config)
    shade.value = withTiming(1, config)
  })
  const onPressOut = useStableFn(() => {
    press.value = motion
      ? withTiming(0, { duration: toolbar ? 130 : 120, easing: Easing.bezier(0.16, 1, 0.3, 1) })
      : 0
    shade.value = motion ? withTiming(0, { duration: 90, easing: Easing.linear }) : 0
  })
  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: 1 - press.value * (toolbar ? 0.06 : 0.08) },
      { translateY: toolbar ? press.value : 0 }
    ] as const
  }))
  const pressStyle = useAnimatedStyle(() => ({ opacity: shade.value }))
  return { onPressIn, onPressOut, iconStyle, pressStyle }
}
