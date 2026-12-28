/*
 * @Author: czy0729
 * @Date: 2026-08-11 00:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { memo } from 'react'
import { Animated, StyleSheet } from 'react-native'
import { stl } from '@utils'
import { LinearGradient } from '../../linear-gradient'
import { useShimmerAnimation } from './hooks'
import { GRADIENT } from './ds'
import { styles } from './styles'

import type { Props } from './types'

/** 骨架屏扫光组件 */
function Shimmer({ width, colors, duration }: Props) {
  const animatedStyle = useShimmerAnimation(width, duration)
  if (!animatedStyle) return null

  return (
    <Animated.View style={stl(StyleSheet.absoluteFill, animatedStyle)}>
      <LinearGradient rawStops colors={colors} {...GRADIENT} style={styles.gradient} />
    </Animated.View>
  )
}

export default memo(Shimmer)
