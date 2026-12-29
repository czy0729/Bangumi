/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useEffect } from 'react'
import { PixelRatio } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { memoStyles } from '../styles'
import { indicatorDuration } from '../utils'
import { styles } from './styles'

import type { ItemProps } from './types'

export const Indicator = observer(
  ({ layout, animate, center }: Pick<ItemProps, 'layout' | 'animate'> & { center: number }) => {
    const { cell, pill, horizontal, single } = layout
    const target = PixelRatio.roundToNearestPixel(center - pill / 2)
    const pixel = 1 / PixelRatio.get()
    const x = useSharedValue(target)
    const opacity = useSharedValue(1)
    useAnimatedReaction(
      () => ({ target, animate }),
      (next, prev) => {
        if (prev && next.target === prev.target && next.animate === prev.animate) return
        cancelAnimation(x)
        cancelAnimation(opacity)
        const duration =
          prev && next.animate && prev.animate
            ? indicatorDuration(Math.abs(x.value - next.target), cell, pixel)
            : 0
        if (!duration) {
          x.value = next.target
          opacity.value = 1
          return
        }
        if (duration === 180) {
          opacity.value = withTiming(
            0,
            { duration: 70, easing: Easing.bezier(0.4, 0, 1, 1) },
            finished => {
              if (!finished) return
              x.value = next.target
              opacity.value = withTiming(1, { duration: 110, easing: Easing.bezier(0.2, 0, 0, 1) })
            }
          )
          return
        }
        opacity.value = withTiming(1, { duration: 90 })
        x.value = withTiming(next.target, { duration, easing: Easing.bezier(0.22, 0.7, 0.2, 1) })
      },
      [target, animate, cell, pixel]
    )
    useEffect(
      () => () => {
        cancelAnimation(x)
        cancelAnimation(opacity)
      },
      [x, opacity]
    )
    const motion = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [{ translateX: x.value }]
    }))
    return (
      <Animated.View
        pointerEvents='none'
        accessible={false}
        style={stl(
          styles.pill,
          horizontal && styles.wide,
          single && styles.single,
          memoStyles().selected,
          { width: pill, left: 0 },
          motion
        )}
      />
    )
  }
)
