/*
 * @Author: czy0729
 * @Date: 2026-12-28 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 16:00:00
 *
 * 标签切换后的颜色过渡
 */
import { useLayoutEffect } from 'react'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { stl, timing } from '@utils'
import { memoStyles } from './styles'

import type { MotionProps } from './types'

export default function Motion({ onEnd, children }: MotionProps) {
  const styles = memoStyles()
  const opacity = useSharedValue(0.35)
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }))

  useLayoutEffect(() => {
    let current = true
    opacity.value = timing(0, { duration: 110 }, finished => {
      if (current && finished) onEnd()
    })
    return () => {
      current = false
    }
  }, [onEnd, opacity])

  return (
    <Animated.View
      style={stl(styles.previous, fadeStyle)}
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      needsOffscreenAlphaCompositing
    >
      {children}
    </Animated.View>
  )
}
