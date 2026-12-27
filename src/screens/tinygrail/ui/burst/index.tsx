/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 局部星芒与定向碎晶
 */
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { FACET } from '../theme'

import type { Props } from './types'

export default function GrailBurst({ clock, start, color, direction = 0, size = 80 }: Props) {
  const tween = (times: number[], outputRange: number[]) =>
    clock.interpolate({ inputRange: times.map(t => start + t), outputRange, extrapolate: 'clamp' })
  const travel = direction * size * 0.32
  return (
    <View
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2
      }}
    >
      <Animated.View
        style={{
          ...StyleSheet.absoluteFill,
          opacity: tween([0, 32, 134, 320], [0, 1, 0.9, 0]),
          transform: [
            { translateX: tween([0, 120, 320], [0, travel * 0.76, travel]) },
            { translateY: tween([0, 130, 320], [0, -2, 5]) },
            { scale: tween([0, 80, 180, 320], [0.1, 0.66, 0.9, 1]) },
            { scaleX: direction || 1 }
          ]
        }}
      >
        <Svg width={size} height={size} viewBox='-50 -50 100 100'>
          <Path
            d='M-11 -9L-28 -24M-19 5L-41 10M-4 15L-9 29M5 -18L10 -39M16 -8L40 -20M20 3L46 7M12 13L28 30'
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap='round'
            opacity={0.7}
          />
          <Path
            d='M-33 -7l3 4 -3 4 -3 -4Z M-14 -35l2 3 -2 3 -2 -3Z M28 -34l3 5 -3 5 -3 -5Z M7 29l3 4 -3 4 -3 -4Z M42 -7l2 3 -2 3 -2 -3Z'
            fill={color}
          />
          <Path
            d='M37 11l1.5 5 5 1.5 -5 1.5 -1.5 5 -1.5 -5 -5 -1.5 5 -1.5Z M-24 20l1.5 5 5 1 -5 1 -1.5 5 -1.5 -5 -5 -1 5 -1Z'
            fill={color}
          />
        </Svg>
      </Animated.View>
      <Animated.View
        style={{
          ...StyleSheet.absoluteFill,
          opacity: tween([0, 26, 150], [0, 1, 0]),
          transform: [{ scale: tween([0, 45, 150], [0.2, 1, 0.65]) }, { rotate: '-14deg' }]
        }}
      >
        <Svg width={size} height={size} viewBox='-50 -50 100 100'>
          <Circle r={19} fill={color} opacity={0.18} />
          <Path d='M-48 0L-5 -4L0 -27L5 -4L48 0L5 4L0 27L-5 4Z' fill={color} />
          <Path d='M-32 0L-2 -2L0 -18L2 -2L32 0L2 2L0 18L-2 2Z' fill={FACET.color} />
        </Svg>
      </Animated.View>
    </View>
  )
}
