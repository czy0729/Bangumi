/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 状态栏毛玻璃条, 随列表滚动距离渐显
 */
import { useState } from 'react'
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle
} from 'react-native-reanimated'
import { BlurView } from '@_'
import { memo } from '@utils/decorators'
import { BLUR_END, BLUR_START } from './ds'
import { styles } from './styles'

import type { Props } from './types'

function StatusBarBlur({ scrollY, statusBarHeight }: Props) {
  const [active, setActive] = useState(false)

  useAnimatedReaction(
    () => (scrollY ? scrollY.value : 0) > BLUR_START,
    (value, prev) => {
      if (value !== prev) runOnJS(setActive)(value)
    }
  )

  const opacityStyle = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0
    return {
      opacity: interpolate(y, [BLUR_START, BLUR_END], [0, 1], Extrapolation.CLAMP)
    }
  })

  if (!active) return null

  return (
    <Animated.View
      style={[styles.bar, { height: statusBarHeight }, opacityStyle]}
      pointerEvents='none'
    >
      <BlurView style={styles.blur} />
    </Animated.View>
  )
}

export default memo(StatusBarBlur)
