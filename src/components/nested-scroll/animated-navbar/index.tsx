/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:54:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { styles } from './styles'

import type { Props } from './types'

function AnimatedNavbar({
  statusBarHeight,
  headerHeight,
  headerOpacity,
  OverflowHeaderComponent,
  TopNavbarComponent
}: Props) {
  const layout = { height: headerHeight, paddingTop: statusBarHeight }
  const title = useAnimatedStyle(() => ({ opacity: headerOpacity.value }))
  const overflow = useAnimatedStyle(() => ({ opacity: 1 - headerOpacity.value }))
  return (
    <>
      {!!TopNavbarComponent && (
        <Animated.View style={[styles.container, styles.header, layout, { zIndex: 2 }, title]}>
          {TopNavbarComponent}
        </Animated.View>
      )}
      {!!OverflowHeaderComponent && (
        <Animated.View
          style={[styles.container, styles.overflowHeader, layout, { zIndex: 1 }, overflow]}
        >
          {OverflowHeaderComponent}
        </Animated.View>
      )}
    </>
  )
}

export default observer(AnimatedNavbar)
