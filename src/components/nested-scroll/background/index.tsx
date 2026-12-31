/*
 * @Author: czy0729
 * @Date: 2026-03-14 05:54:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { styles } from './styles'

import type { Props } from './types'

function Background({ height, scroll, children }: Props) {
  const motion = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.min(height, Math.max(0, scroll.value)) }]
  }))
  return <Animated.View style={[styles.background, { height }, motion]}>{children}</Animated.View>
}

export default observer(Background)
